"use server";

import { customAlphabet } from "nanoid";

import { computeCartTotals } from "@/lib/cart";
import { SHIPPING_METHODS } from "@/lib/constants";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getUserAddress } from "@/services/address.service";
import { resolveCartLines } from "@/services/cart.service";
import { validateCoupon } from "@/services/coupon.service";
import { checkoutSchema } from "@/features/checkout/schemas";
import type { AddressDTO } from "@/services/address.service";
import type { ActionResult } from "@/types";

const orderCode = customAlphabet("0123456789ABCDEFGHJKLMNPQRSTUVWXYZ", 8);

/** Snapshot an address into an immutable JSON blob for the order. */
function snapshot(a: AddressDTO) {
  return {
    fullName: a.fullName,
    phone: a.phone,
    line1: a.line1,
    line2: a.line2,
    city: a.city,
    state: a.state,
    postalCode: a.postalCode,
    country: a.country,
  };
}

export interface PlaceOrderResult {
  orderId: string;
  orderNumber: string;
  paymentMethod: "RAZORPAY" | "COD";
  total: number;
}

/**
 * Create an order transactionally: re-validate stock + coupon server-side,
 * snapshot prices/addresses, decrement inventory, record the coupon
 * redemption, create a PENDING payment, and clear the user's cart.
 */
export async function placeOrderAction(input: unknown): Promise<ActionResult<PlaceOrderResult>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Please sign in to place your order." };

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please review your details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const data = parsed.data;

  // Addresses must belong to the user.
  const shippingAddress = await getUserAddress(user.id, data.shippingAddressId);
  if (!shippingAddress) return { success: false, error: "Invalid shipping address." };

  const billingAddress = data.sameBilling
    ? shippingAddress
    : data.billingAddressId
      ? await getUserAddress(user.id, data.billingAddressId)
      : null;
  if (!data.sameBilling && !billingAddress) {
    return { success: false, error: "Invalid billing address." };
  }

  // Re-resolve the cart authoritatively.
  const { items, subtotal } = await resolveCartLines(data.lines);
  if (items.length === 0) return { success: false, error: "Your cart is empty." };
  if (items.some((i) => i.adjusted)) {
    return {
      success: false,
      error: "Some items changed in stock or price. Please review your cart.",
    };
  }

  // Re-validate the coupon.
  let discount = 0;
  let couponId: string | undefined;
  let couponCode: string | undefined;
  if (data.couponCode) {
    const result = await validateCoupon(data.couponCode, subtotal, user.id);
    if (!result.valid) return { success: false, error: result.message };
    discount = result.discount;
    couponId = result.couponId;
    couponCode = result.code;
  }

  const method = SHIPPING_METHODS.find((m) => m.id === data.shippingMethod) ?? SHIPPING_METHODS[0];
  const totals = computeCartTotals(subtotal, discount, method.fee || undefined);

  const orderNumber = `NS-${new Date().getFullYear()}-${orderCode()}`;
  const isCod = data.paymentMethod === "COD";

  try {
    const order = await prisma.$transaction(async (tx) => {
      // Decrement inventory with an optimistic guard against oversell.
      for (const item of items) {
        const where = item.variantId
          ? { variantId: item.variantId }
          : { productId: item.productId };
        const result = await tx.inventory.updateMany({
          where: { ...where, quantity: { gte: item.quantity } },
          data: { quantity: { decrement: item.quantity } },
        });
        if (result.count === 0) {
          throw new Error(`OUT_OF_STOCK:${item.name}`);
        }
      }

      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          status: isCod ? "CONFIRMED" : "PENDING",
          subtotal: totals.subtotal,
          discount: totals.discount,
          tax: totals.tax,
          shippingFee: totals.shipping,
          total: totals.total,
          couponId,
          couponCode,
          shippingAddress: snapshot(shippingAddress),
          billingAddress: billingAddress ? snapshot(billingAddress) : snapshot(shippingAddress),
          items: {
            create: items.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              name: i.name,
              image: i.image,
              unitPrice: i.price,
              quantity: i.quantity,
              total: i.lineTotal,
            })),
          },
          payment: {
            create: {
              method: data.paymentMethod,
              amount: totals.total,
              status: "PENDING",
            },
          },
          shipment: { create: { status: "PENDING" } },
        },
        select: { id: true, orderNumber: true, total: true },
      });

      // Record coupon usage.
      if (couponId) {
        await tx.coupon.update({ where: { id: couponId }, data: { usedCount: { increment: 1 } } });
        await tx.couponRedemption.create({
          data: { couponId, userId: user.id, orderId: created.id },
        });
      }

      // Clear the user's server cart.
      const cart = await tx.cart.findUnique({ where: { userId: user.id }, select: { id: true } });
      if (cart) await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return created;
    });

    return {
      success: true,
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentMethod: data.paymentMethod,
        total: totals.total,
      },
    };
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("OUT_OF_STOCK:")) {
      return {
        success: false,
        error: `Sorry, "${err.message.split(":")[1]}" just went out of stock.`,
      };
    }
    console.error("placeOrder failed", err);
    return { success: false, error: "Something went wrong placing your order. Please try again." };
  }
}

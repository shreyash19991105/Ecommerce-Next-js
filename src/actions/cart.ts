"use server";

import { computeCartTotals } from "@/lib/cart";
import { getCurrentUser } from "@/lib/session";
import {
  mergeGuestIntoUserCart,
  replaceUserCart,
  resolveCartLines,
} from "@/services/cart.service";
import { validateCoupon } from "@/services/coupon.service";
import type { CartSummary, MinimalCartLine } from "@/features/cart/types";

/**
 * The authoritative cart summary: resolves prices/stock server-side, validates
 * any coupon, and computes tax/shipping/total. Works for guests and users.
 */
export async function getCartSummaryAction(
  lines: MinimalCartLine[],
  couponCode?: string | null,
): Promise<CartSummary> {
  const user = await getCurrentUser();
  const { items, subtotal } = await resolveCartLines(lines);

  let discount = 0;
  let coupon: CartSummary["coupon"] = null;
  let couponError: string | null = null;

  if (couponCode && subtotal > 0) {
    const result = await validateCoupon(couponCode, subtotal, user?.id);
    if (result.valid) {
      discount = result.discount;
      coupon = { code: result.code!, discount: result.discount, message: result.message };
    } else {
      couponError = result.message;
    }
  }

  const totals = computeCartTotals(subtotal, discount);
  const adjusted = items.some((i) => i.adjusted);

  return { items, totals, coupon, couponError, adjusted };
}

/** Persist the cart for signed-in users (no-op for guests). */
export async function persistCartAction(lines: MinimalCartLine[]): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await replaceUserCart(user.id, lines);
}

/**
 * On login, merge the guest's local cart into their server cart and return the
 * merged lines so the client store can be reconciled.
 */
export async function mergeCartAction(
  guestLines: MinimalCartLine[],
): Promise<MinimalCartLine[]> {
  const user = await getCurrentUser();
  if (!user) return guestLines;
  const merged = await mergeGuestIntoUserCart(user.id, guestLines);
  return merged.map((l) => ({
    productId: l.productId,
    variantId: l.variantId ?? null,
    quantity: l.quantity,
  }));
}

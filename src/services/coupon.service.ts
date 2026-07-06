import "server-only";

import { prisma } from "@/lib/prisma";

export interface CouponValidation {
  valid: boolean;
  message: string;
  /** Discount amount in major currency units (0 when invalid). */
  discount: number;
  code?: string;
  couponId?: string;
}

/**
 * Validate a coupon against the current subtotal and (optionally) the user's
 * prior redemptions. Returns the computed discount — never trusts the client.
 */
export async function validateCoupon(
  rawCode: string,
  subtotal: number,
  userId?: string,
): Promise<CouponValidation> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { valid: false, message: "Enter a coupon code.", discount: 0 };

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  const invalid = (message: string): CouponValidation => ({ valid: false, message, discount: 0 });

  if (!coupon || !coupon.isActive) return invalid("This coupon is not valid.");

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) return invalid("This coupon isn’t active yet.");
  if (coupon.expiresAt && coupon.expiresAt < now) return invalid("This coupon has expired.");

  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    return invalid("This coupon has reached its usage limit.");
  }

  const minOrder = coupon.minOrderAmount?.toNumber() ?? 0;
  if (subtotal < minOrder) {
    return invalid(`Add items worth ₹${minOrder} to use this coupon.`);
  }

  if (userId && coupon.perUserLimit != null) {
    const used = await prisma.couponRedemption.count({
      where: { couponId: coupon.id, userId },
    });
    if (used >= coupon.perUserLimit) return invalid("You’ve already used this coupon.");
  }

  // Compute discount.
  let discount: number;
  if (coupon.type === "PERCENTAGE") {
    discount = (subtotal * coupon.value.toNumber()) / 100;
    const cap = coupon.maxDiscount?.toNumber();
    if (cap != null) discount = Math.min(discount, cap);
  } else {
    discount = coupon.value.toNumber();
  }
  discount = Math.min(Math.round(discount * 100) / 100, subtotal);

  return {
    valid: true,
    message: `Coupon applied — you saved ₹${discount}.`,
    discount,
    code: coupon.code,
    couponId: coupon.id,
  };
}

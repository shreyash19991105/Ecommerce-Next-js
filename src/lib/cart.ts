import {
  DEFAULT_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  TAX_RATE,
} from "@/lib/constants";

export interface CartTotals {
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  /** Amount remaining to unlock free shipping (0 if already free). */
  freeShippingRemaining: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Pure totals calculator shared by the server (authoritative) and client
 * (optimistic display). Tax applies to the post-discount amount; shipping is
 * waived above the free-shipping threshold.
 */
export function computeCartTotals(
  subtotal: number,
  discount = 0,
  /** Flat shipping override (e.g. Express). When omitted, the free-shipping rule applies. */
  shippingOverride?: number,
): CartTotals {
  const safeSubtotal = Math.max(0, round2(subtotal));
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, round2(discount)));
  const taxable = safeSubtotal - safeDiscount;
  const tax = round2(taxable * TAX_RATE);
  const shipping =
    safeSubtotal <= 0
      ? 0
      : shippingOverride != null
        ? round2(shippingOverride)
        : safeSubtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : DEFAULT_SHIPPING_FEE;
  const total = round2(taxable + tax + shipping);

  return {
    subtotal: safeSubtotal,
    discount: safeDiscount,
    tax,
    shipping,
    total,
    freeShippingRemaining:
      safeSubtotal > 0 && safeSubtotal < FREE_SHIPPING_THRESHOLD
        ? round2(FREE_SHIPPING_THRESHOLD - safeSubtotal)
        : 0,
  };
}

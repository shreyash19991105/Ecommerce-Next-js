export interface CartLine {
  /** Stable key: `productId:variantId` (or `productId:default`). */
  id: string;
  productId: string;
  variantId: string | null;
  name: string;
  slug: string;
  image: string | null;
  variantName: string | null;
  price: number;
  quantity: number;
  /** Max purchasable units (from inventory) for clamping quantity. */
  maxQty: number;
}

/** Minimal shape sent to the server for authoritative resolution. */
export interface MinimalCartLine {
  productId: string;
  variantId: string | null;
  quantity: number;
}

/** A cart line after server-side price/stock resolution. */
export interface ResolvedCartItem {
  id: string; // productId:variantId
  productId: string;
  variantId: string | null;
  name: string;
  slug: string;
  image: string | null;
  variantName: string | null;
  price: number;
  quantity: number;
  maxQty: number;
  lineTotal: number;
  /** True if the requested quantity was clamped to available stock. */
  adjusted: boolean;
}

export interface AppliedCoupon {
  code: string;
  discount: number;
  message: string;
}

/** Server-authoritative cart summary returned to the client. */
export interface CartSummary {
  items: ResolvedCartItem[];
  totals: import("@/lib/cart").CartTotals;
  coupon: AppliedCoupon | null;
  couponError: string | null;
  /** True when server-side stock forced a quantity/line change. */
  adjusted: boolean;
}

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

import "server-only";

import { prisma } from "@/lib/prisma";
import { getProductsByIds } from "@/services/product.service";
import type { ProductSummary } from "@/features/products/types";

/** The set of product ids in a user's wishlist (for hydrating the store). */
export async function getWishlistProductIds(userId: string): Promise<string[]> {
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId },
    select: { items: { select: { productId: true }, orderBy: { createdAt: "desc" } } },
  });
  return wishlist?.items.map((i) => i.productId) ?? [];
}

/** Full product summaries for the wishlist page. */
export async function getWishlistProducts(userId: string): Promise<ProductSummary[]> {
  const ids = await getWishlistProductIds(userId);
  return getProductsByIds(ids);
}

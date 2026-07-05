"use server";

import { getProductsByIds } from "@/services/product.service";
import type { ProductSummary } from "@/features/products/types";

/** Resolve product summaries for client-held ids (recently viewed). */
export async function getProductsByIdsAction(ids: string[]): Promise<ProductSummary[]> {
  if (!ids.length) return [];
  return getProductsByIds(ids.slice(0, 12));
}

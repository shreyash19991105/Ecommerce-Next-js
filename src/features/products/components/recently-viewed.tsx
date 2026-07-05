"use client";

import { useEffect, useState } from "react";

import { getProductsByIdsAction } from "@/actions/products";
import { ProductCard } from "@/components/shared/product-card";
import { useRecentlyViewedStore } from "@/features/products/recently-viewed-store";
import type { ProductSummary } from "@/features/products/types";

/**
 * Records the current product as viewed, then renders the visitor's other
 * recently-viewed products (resolved on the server via an action).
 */
export function RecentlyViewed({ currentId }: { currentId: string }) {
  const ids = useRecentlyViewedStore((s) => s.ids);
  const visit = useRecentlyViewedStore((s) => s.visit);
  const [products, setProducts] = useState<ProductSummary[]>([]);

  // Record this visit once.
  useEffect(() => {
    visit(currentId);
  }, [currentId, visit]);

  // Fetch summaries for the other viewed products.
  useEffect(() => {
    const others = ids.filter((id) => id !== currentId).slice(0, 6);
    if (others.length === 0) {
      setProducts([]);
      return;
    }
    let active = true;
    getProductsByIdsAction(others).then((res) => {
      if (active) setProducts(res);
    });
    return () => {
      active = false;
    };
  }, [ids, currentId]);

  if (products.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="mb-6 text-xl font-bold tracking-tight">Recently viewed</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}

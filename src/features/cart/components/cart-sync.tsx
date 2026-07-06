"use client";

import { useEffect, useRef } from "react";

import { getCartSummaryAction, mergeCartAction, persistCartAction } from "@/actions/cart";
import { toMinimalLines, useCartStore } from "@/features/cart/store";
import type { CartLine, ResolvedCartItem } from "@/features/cart/types";

function toCartLine(i: ResolvedCartItem): CartLine {
  return {
    id: i.id,
    productId: i.productId,
    variantId: i.variantId,
    name: i.name,
    slug: i.slug,
    image: i.image,
    variantName: i.variantName,
    price: i.price,
    quantity: i.quantity,
    maxQty: i.maxQty,
  };
}

/**
 * Keeps the persisted local cart in sync with the server for signed-in users:
 * merges the guest cart into the DB on first mount, reconciles prices, then
 * debounce-persists subsequent changes. Renders nothing.
 */
export function CartSync({ isAuthenticated }: { isAuthenticated: boolean }) {
  const hydrated = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 1) Merge + reconcile once on mount (authenticated only).
  useEffect(() => {
    if (!isAuthenticated || hydrated.current) return;
    let active = true;

    (async () => {
      const local = toMinimalLines(useCartStore.getState().items);
      const merged = await mergeCartAction(local);
      const summary = await getCartSummaryAction(merged, useCartStore.getState().couponCode);
      if (!active) return;
      useCartStore.getState().replaceAll(summary.items.map(toCartLine));
      hydrated.current = true;
    })();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  // 2) Debounced persistence of subsequent changes.
  useEffect(() => {
    if (!isAuthenticated) return;
    const unsub = useCartStore.subscribe((state) => {
      if (!hydrated.current) return;
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        void persistCartAction(toMinimalLines(state.items));
      }, 800);
    });
    return () => {
      unsub();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [isAuthenticated]);

  return null;
}

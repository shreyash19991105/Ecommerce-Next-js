"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { CartLine, MinimalCartLine } from "@/features/cart/types";

export function lineKey(productId: string, variantId?: string | null): string {
  return `${productId}:${variantId ?? "default"}`;
}

interface CartState {
  items: CartLine[];
  couponCode: string | null;
  addItem: (line: Omit<CartLine, "id" | "quantity">, qty?: number) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  /** Reconcile local items from server-resolved data (merge/hydrate). */
  replaceAll: (items: CartLine[]) => void;
  setCoupon: (code: string | null) => void;
  clear: () => void;
}

/**
 * Client cart, persisted to localStorage so it survives reloads and guest
 * sessions. The Cart step layers server sync, coupons, and totals on top of
 * this; here it powers Add-to-Cart and the header count.
 */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      couponCode: null,

      addItem: (line, qty = 1) =>
        set((state) => {
          const id = lineKey(line.productId, line.variantId);
          const existing = state.items.find((i) => i.id === id);
          if (existing) {
            const quantity = Math.min(existing.maxQty, existing.quantity + qty);
            return {
              items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
            };
          }
          const quantity = Math.min(line.maxQty, Math.max(1, qty));
          return { items: [...state.items, { ...line, id, quantity }] };
        }),

      removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

      updateQty: (id, qty) =>
        set((state) => ({
          items: state.items
            .map((i) => (i.id === id ? { ...i, quantity: Math.min(i.maxQty, Math.max(1, qty)) } : i))
            .filter((i) => i.quantity > 0),
        })),

      replaceAll: (items) => set({ items }),

      setCoupon: (code) => set({ couponCode: code }),

      clear: () => set({ items: [], couponCode: null }),
    }),
    { name: "nextshop-cart", version: 1 },
  ),
);

/** Derived selectors (kept out of state to avoid recomputation churn). */
export const selectTotalItems = (s: CartState) =>
  s.items.reduce((n, i) => n + i.quantity, 0);

export const selectSubtotal = (s: CartState) =>
  s.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

/** Map store lines to the minimal shape the server resolves against. */
export function toMinimalLines(items: CartLine[]): MinimalCartLine[] {
  return items.map((i) => ({
    productId: i.productId,
    variantId: i.variantId,
    quantity: i.quantity,
  }));
}

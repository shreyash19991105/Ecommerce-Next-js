"use client";

import { create } from "zustand";

interface WishlistState {
  ids: Set<string>;
  hydrated: boolean;
  /** Replace the whole set (used to hydrate from the server session). */
  hydrate: (ids: string[]) => void;
  has: (id: string) => boolean;
  add: (id: string) => void;
  remove: (id: string) => void;
  toggle: (id: string) => boolean; // returns the new state (true = now saved)
}

/**
 * Client-side mirror of the user's wishlist product ids. Kept in sync with the
 * server via the wishlist Server Actions; enables instant, optimistic UI and a
 * live header count without prop-drilling.
 */
export const useWishlistStore = create<WishlistState>((set, get) => ({
  ids: new Set(),
  hydrated: false,
  hydrate: (ids) => set({ ids: new Set(ids), hydrated: true }),
  has: (id) => get().ids.has(id),
  add: (id) =>
    set((s) => {
      const next = new Set(s.ids);
      next.add(id);
      return { ids: next };
    }),
  remove: (id) =>
    set((s) => {
      const next = new Set(s.ids);
      next.delete(id);
      return { ids: next };
    }),
  toggle: (id) => {
    const nowSaved = !get().ids.has(id);
    set((s) => {
      const next = new Set(s.ids);
      if (nowSaved) next.add(id);
      else next.delete(id);
      return { ids: next };
    });
    return nowSaved;
  },
}));

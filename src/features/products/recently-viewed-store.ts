"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import { RECENTLY_VIEWED_LIMIT } from "@/lib/constants";

interface RecentlyViewedState {
  ids: string[];
  /** Record a viewed product, moving it to the front and capping the list. */
  visit: (id: string) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      ids: [],
      visit: (id) =>
        set((state) => ({
          ids: [id, ...state.ids.filter((x) => x !== id)].slice(0, RECENTLY_VIEWED_LIMIT),
        })),
    }),
    { name: "nextshop-recently-viewed", version: 1 },
  ),
);

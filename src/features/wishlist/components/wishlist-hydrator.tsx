"use client";

import { useEffect } from "react";

import { useWishlistStore } from "@/features/wishlist/store";

/** Seeds the wishlist store from the server session on first render. */
export function WishlistHydrator({ ids }: { ids: string[] }) {
  const hydrate = useWishlistStore((s) => s.hydrate);

  useEffect(() => {
    hydrate(ids);
  }, [ids, hydrate]);

  return null;
}

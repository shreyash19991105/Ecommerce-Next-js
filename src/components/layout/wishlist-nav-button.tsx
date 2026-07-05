"use client";

import { Heart } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { useWishlistStore } from "@/features/wishlist/store";

/** Header wishlist icon with a live count badge from the store. */
export function WishlistNavButton() {
  const count = useWishlistStore((s) => s.ids.size);

  return (
    <Button asChild variant="ghost" size="icon" aria-label={`Wishlist (${count})`} className="relative">
      <Link href={ROUTES.wishlist}>
        <Heart className="size-5" />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </Link>
    </Button>
  );
}

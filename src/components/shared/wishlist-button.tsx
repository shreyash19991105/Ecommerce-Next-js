"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  productId: string;
  initialInWishlist?: boolean;
  className?: string;
}

/**
 * Wishlist toggle. Currently optimistic-only; it is wired to the wishlist
 * Server Action + store in the Wishlist step. Kept as a shared primitive so
 * ProductCard and the product page can both use it.
 */
export function WishlistButton({ productId, initialInWishlist = false, className }: WishlistButtonProps) {
  const [active, setActive] = useState(initialInWishlist);

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={cn("rounded-full shadow-sm", className)}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setActive((v) => !v);
        toast(active ? "Removed from wishlist" : "Saved to wishlist");
        void productId; // used by the server action wiring in a later step
      }}
    >
      <Heart className={cn("size-4", active && "fill-red-500 text-red-500")} />
    </Button>
  );
}

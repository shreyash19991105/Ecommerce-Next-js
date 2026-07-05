"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import { toggleWishlistAction } from "@/actions/wishlist";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useWishlistStore } from "@/features/wishlist/store";

interface WishlistButtonProps {
  productId: string;
  className?: string;
}

/**
 * Wishlist toggle. Optimistically updates the Zustand store, calls the Server
 * Action, and reverts on failure. Anonymous users are nudged to sign in.
 */
export function WishlistButton({ productId, className }: WishlistButtonProps) {
  const router = useRouter();
  const inWishlist = useWishlistStore((s) => s.ids.has(productId));
  const toggle = useWishlistStore((s) => s.toggle);
  const [pending, startTransition] = useTransition();

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const nowSaved = toggle(productId); // optimistic
    startTransition(async () => {
      const result = await toggleWishlistAction(productId);
      if (!result.success) {
        toggle(productId); // revert
        toast.error(result.error, {
          action: { label: "Sign in", onClick: () => router.push(ROUTES.login) },
        });
        return;
      }
      // Reconcile with the authoritative server state.
      if (result.data.inWishlist !== nowSaved) toggle(productId);
      toast(result.data.inWishlist ? "Saved to wishlist" : "Removed from wishlist");
    });
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="icon"
      aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={inWishlist}
      disabled={pending}
      className={cn("rounded-full shadow-sm", className)}
      onClick={onClick}
    >
      <Heart className={cn("size-4", inWishlist && "fill-red-500 text-red-500")} />
    </Button>
  );
}

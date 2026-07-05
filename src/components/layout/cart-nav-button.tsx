"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { useMounted } from "@/hooks/use-mounted";
import { selectTotalItems, useCartStore } from "@/features/cart/store";

/** Header cart icon with a live item-count badge (mounted-guarded for SSR). */
export function CartNavButton() {
  const mounted = useMounted();
  const count = useCartStore(selectTotalItems);
  const show = mounted && count > 0;

  return (
    <Button asChild variant="ghost" size="icon" aria-label={`Cart (${show ? count : 0})`} className="relative">
      <Link href={ROUTES.cart}>
        <ShoppingBag className="size-5" />
        {show && (
          <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </Link>
    </Button>
  );
}

"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";

import { getCartSummaryAction } from "@/actions/cart";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { computeCartTotals } from "@/lib/cart";
import { ROUTES } from "@/lib/constants";
import { useMounted } from "@/hooks/use-mounted";
import { CartLineItem } from "@/features/cart/components/cart-line-item";
import { CartSummary } from "@/features/cart/components/cart-summary";
import { toMinimalLines, useCartStore } from "@/features/cart/store";

export function CartView() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);

  const minimalLines = toMinimalLines(items);

  // Authoritative summary from the server, refetched whenever lines/coupon change.
  const { data, isFetching, isPending } = useQuery({
    queryKey: ["cart-summary", minimalLines, couponCode],
    queryFn: () => getCartSummaryAction(minimalLines, couponCode),
    enabled: mounted && items.length > 0,
    placeholderData: keepPreviousData,
  });

  // Avoid hydration mismatch: cart lives in localStorage.
  if (!mounted) {
    return <CartSkeleton />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your cart is empty"
        description="Looks like you haven’t added anything yet."
        action={
          <Button asChild>
            <Link href={ROUTES.products}>Start shopping</Link>
          </Button>
        }
      />
    );
  }

  const resolvedItems = data?.items ?? [];
  const totals = data?.totals ?? computeCartTotals(0);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        {isPending ? (
          <CartListSkeleton />
        ) : resolvedItems.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            The items in your cart are no longer available.
          </p>
        ) : (
          <div className="divide-y">
            {resolvedItems.map((item) => (
              <CartLineItem key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      <div className="lg:sticky lg:top-20 lg:self-start">
        <CartSummary
          totals={totals}
          coupon={data?.coupon ?? null}
          couponError={data?.couponError ?? null}
          pending={isFetching}
        />
      </div>
    </div>
  );
}

function CartListSkeleton() {
  return (
    <div className="divide-y">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex gap-4 py-5">
          <Skeleton className="size-24 rounded-md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-8 w-28" />
          </div>
        </div>
      ))}
    </div>
  );
}

function CartSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <CartListSkeleton />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}

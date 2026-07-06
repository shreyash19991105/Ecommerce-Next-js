"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { formatCurrency } from "@/utils/format";
import { useCartStore } from "@/features/cart/store";
import type { ResolvedCartItem } from "@/features/cart/types";

export function CartLineItem({ item }: { item: ResolvedCartItem }) {
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  return (
    <div className="flex gap-4 py-5">
      <Link
        href={ROUTES.product(item.slug)}
        className="relative size-20 shrink-0 overflow-hidden rounded-md bg-muted sm:size-24"
      >
        {item.image && (
          <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
        )}
      </Link>

      <div className="flex flex-1 flex-col">
        <div className="flex justify-between gap-2">
          <div>
            <Link href={ROUTES.product(item.slug)} className="font-medium hover:underline">
              {item.name}
            </Link>
            {item.variantName && (
              <p className="text-sm text-muted-foreground">{item.variantName}</p>
            )}
            <p className="mt-1 text-sm text-muted-foreground">{formatCurrency(item.price)}</p>
          </div>
          <p className="font-semibold">{formatCurrency(item.lineTotal)}</p>
        </div>

        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-center rounded-md border">
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => updateQty(item.id, item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label="Decrease quantity"
            >
              <Minus className="size-3.5" />
            </Button>
            <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => updateQty(item.id, item.quantity + 1)}
              disabled={item.quantity >= item.maxQty}
              aria-label="Increase quantity"
            >
              <Plus className="size-3.5" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => removeItem(item.id)}
          >
            <Trash2 className="mr-1.5 size-4" /> Remove
          </Button>
        </div>

        {item.adjusted && (
          <p className="mt-2 text-xs text-amber-600">
            Quantity adjusted to available stock ({item.maxQty}).
          </p>
        )}
      </div>
    </div>
  );
}

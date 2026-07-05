"use client";

import { Check, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Price } from "@/components/shared/price";
import { RatingStars } from "@/components/shared/rating-stars";
import { WishlistButton } from "@/components/shared/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/format";
import { useCartStore } from "@/features/cart/store";
import type { ProductDetail } from "@/features/products/types";

export function ProductPurchasePanel({ product }: { product: ProductDetail }) {
  const hasVariants = product.variants.length > 0;
  const addItem = useCartStore((s) => s.addItem);

  // Default to the first in-stock variant (or first) when variants exist.
  const [variantId, setVariantId] = useState<string | null>(() => {
    if (!hasVariants) return null;
    return (product.variants.find((v) => v.inStock) ?? product.variants[0]).id;
  });
  const [qty, setQty] = useState(1);

  const selected = useMemo(
    () => product.variants.find((v) => v.id === variantId) ?? null,
    [product.variants, variantId],
  );

  const price = selected?.price ?? product.price;
  const available = hasVariants ? (selected?.available ?? 0) : product.available;
  const inStock = available > 0;
  const lowStock = inStock && available <= 5;

  function handleAdd() {
    if (hasVariants && !selected) {
      toast.error("Please choose an option first.");
      return;
    }
    addItem(
      {
        productId: product.id,
        variantId: selected?.id ?? null,
        name: product.name,
        slug: product.slug,
        image: product.images[0]?.url ?? null,
        variantName: selected?.name ?? null,
        price,
        maxQty: available,
      },
      qty,
    );
    toast.success("Added to cart", {
      description: `${product.name}${selected ? ` · ${selected.name}` : ""} × ${qty}`,
    });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {product.brand && (
          <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            {product.brand.name}
          </span>
        )}
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>
        {product.ratingCount > 0 && (
          <RatingStars value={product.ratingAverage} count={product.ratingCount} size="md" />
        )}
      </div>

      <Price value={price} compareAt={product.compareAtPrice} className="text-2xl" />

      {/* Variant chips */}
      {hasVariants && (
        <div className="space-y-2">
          <span className="text-sm font-medium">Options</span>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const isSelected = v.id === variantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={!v.inStock}
                  onClick={() => {
                    setVariantId(v.id);
                    setQty(1);
                  }}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm transition",
                    isSelected && "border-primary ring-1 ring-primary",
                    !v.inStock && "cursor-not-allowed opacity-40 line-through",
                  )}
                  aria-pressed={isSelected}
                >
                  {isSelected && <Check className="size-3.5" />}
                  {v.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Stock status */}
      <div className="flex items-center gap-2 text-sm">
        {inStock ? (
          <>
            <span className="inline-block size-2 rounded-full bg-success" />
            <span className="text-success">In stock</span>
            {lowStock && <Badge variant="outline">Only {available} left</Badge>}
          </>
        ) : (
          <>
            <span className="inline-block size-2 rounded-full bg-destructive" />
            <span className="text-destructive">Out of stock</span>
          </>
        )}
      </div>

      {/* Quantity + actions */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-md border">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1 || !inStock}
            aria-label="Decrease quantity"
          >
            <Minus className="size-4" />
          </Button>
          <span className="w-10 text-center text-sm tabular-nums" aria-live="polite">
            {qty}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setQty((q) => Math.min(available, q + 1))}
            disabled={qty >= available || !inStock}
            aria-label="Increase quantity"
          >
            <Plus className="size-4" />
          </Button>
        </div>

        <Button size="lg" className="flex-1" onClick={handleAdd} disabled={!inStock}>
          <ShoppingBag className="mr-2 size-4" />
          {inStock ? "Add to cart" : "Out of stock"}
        </Button>
        <WishlistButton productId={product.id} className="size-11" />
      </div>

      {/* Shipping note */}
      <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
        <Truck className="size-4 shrink-0" />
        <span>
          Free shipping on orders over {formatCurrency(FREE_SHIPPING_THRESHOLD, { maximumFractionDigits: 0 })}.
        </span>
      </div>

      {product.sku && <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>}
    </div>
  );
}

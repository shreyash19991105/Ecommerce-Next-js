import Image from "next/image";
import Link from "next/link";

import { RatingStars } from "@/components/shared/rating-stars";
import { Price } from "@/components/shared/price";
import { WishlistButton } from "@/components/shared/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { discountPercent } from "@/utils/format";
import type { ProductSummary } from "@/features/products/types";

interface ProductCardProps {
  product: ProductSummary;
  className?: string;
  priority?: boolean;
}

/**
 * Presentational product card (Server Component). Interactive bits (wishlist)
 * are isolated client islands so the card itself stays server-rendered.
 */
export function ProductCard({ product, className, priority }: ProductCardProps) {
  const off =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? discountPercent(product.compareAtPrice, product.price)
      : 0;

  return (
    <div className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        <Link href={ROUTES.product(product.slug)} aria-label={product.name}>
          {product.image ? (
            <Image
              src={product.image}
              alt={product.imageAlt ?? product.name}
              fill
              sizes="(min-width: 1280px) 20vw, (min-width: 768px) 33vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              priority={priority}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No image
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1">
          {off > 0 && <Badge className="bg-red-500 hover:bg-red-500">-{off}%</Badge>}
          {product.isFeatured && <Badge variant="secondary">Featured</Badge>}
        </div>

        {/* Wishlist */}
        <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <WishlistButton productId={product.id} />
        </div>

        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[1px]">
            <Badge variant="outline" className="bg-background">
              Out of stock
            </Badge>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1">
        {product.brand && (
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {product.brand}
          </span>
        )}
        <Link
          href={ROUTES.product(product.slug)}
          className="line-clamp-2 text-sm font-medium leading-snug hover:underline"
        >
          {product.name}
        </Link>
        {product.ratingCount > 0 && (
          <RatingStars value={product.ratingAverage} count={product.ratingCount} />
        )}
        <Price value={product.price} compareAt={product.compareAtPrice} className="mt-1" />
      </div>
    </div>
  );
}

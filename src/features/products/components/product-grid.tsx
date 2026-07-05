import { PackageSearch } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ProductCard } from "@/components/shared/product-card";
import { cn } from "@/lib/utils";
import type { ProductSummary } from "@/features/products/types";

interface ProductGridProps {
  products: ProductSummary[];
  className?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

/** Responsive grid of product cards with a built-in empty state. */
export function ProductGrid({
  products,
  className,
  emptyTitle = "No products found",
  emptyDescription = "Try adjusting your filters or search terms.",
}: ProductGridProps) {
  if (products.length === 0) {
    return <EmptyState icon={PackageSearch} title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4",
        className,
      )}
    >
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} priority={i < 4} />
      ))}
    </div>
  );
}

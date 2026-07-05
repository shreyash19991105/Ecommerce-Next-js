import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { ProductGridSkeleton } from "@/components/shared/product-card-skeleton";
import { getProducts } from "@/services/product.service";
import { getCatalogFilters } from "@/services/catalog.service";
import { CatalogFilters } from "@/features/products/components/catalog-filters";
import { MobileFilters } from "@/features/products/components/mobile-filters";
import { Pagination } from "@/features/products/components/pagination";
import { ProductGrid } from "@/features/products/components/product-grid";
import { SortSelect } from "@/features/products/components/sort-select";
import { buildProductQueryString } from "@/features/products/query";
import type { ListQuery } from "@/types";

/** Async results island — streams in behind a skeleton. */
async function ProductResults({ query }: { query: ListQuery }) {
  const { items, total, page, totalPages } = await getProducts(query);

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        {total} {total === 1 ? "product" : "products"}
      </p>
      <ProductGrid products={items} />
      <Pagination page={page} totalPages={totalPages} />
    </div>
  );
}

interface CatalogViewProps {
  title: string;
  description?: string | null;
  query: ListQuery;
  /** True on category pages, where the category filter group is redundant. */
  hideCategories?: boolean;
}

/** Full catalog layout: sidebar filters + sortable, paginated product grid. */
export async function CatalogView({ title, description, query, hideCategories }: CatalogViewProps) {
  const filters = await getCatalogFilters();
  // Re-key the Suspense boundary on every filter change to re-show the skeleton.
  const resultsKey = buildProductQueryString(query);

  return (
    <Container className="py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-muted-foreground">{description}</p>}
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <CatalogFilters filters={filters} hideCategories={hideCategories} />
          </div>
        </aside>

        <div>
          <div className="mb-6 flex items-center justify-between gap-3">
            <MobileFilters filters={filters} hideCategories={hideCategories} />
            <div className="ml-auto">
              <SortSelect />
            </div>
          </div>

          <Suspense key={resultsKey} fallback={<ProductGridSkeleton count={query.pageSize ?? 12} />}>
            <ProductResults query={query} />
          </Suspense>
        </div>
      </div>
    </Container>
  );
}

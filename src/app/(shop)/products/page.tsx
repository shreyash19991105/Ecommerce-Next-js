import type { Metadata } from "next";
import { Suspense } from "react";

import { CatalogView } from "@/features/products/components/catalog-view";
import { parseProductQuery } from "@/features/products/query";
import type { PageProps } from "@/types";

export const metadata: Metadata = {
  title: "All products",
  description: "Browse the full NextShop catalog with filters, sorting and search.",
};

export default async function ProductsPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const query = parseProductQuery(sp);
  const title = query.search ? `Results for “${query.search}”` : "All products";

  return (
    // Suspense boundary required because filter components read useSearchParams.
    <Suspense>
      <CatalogView title={title} query={query} />
    </Suspense>
  );
}

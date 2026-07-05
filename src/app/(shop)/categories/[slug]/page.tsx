import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getCategoryBySlug } from "@/services/catalog.service";
import { CatalogView } from "@/features/products/components/catalog-view";
import { parseProductQuery } from "@/features/products/query";
import type { PageProps } from "@/types";

export async function generateMetadata({
  params,
}: PageProps<{ slug: string }>): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category" };
  return {
    title: category.name,
    description: category.description ?? `Shop ${category.name} at NextShop.`,
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<{ slug: string }>) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const sp = await searchParams;
  // Force the category filter to this page's category.
  const query = { ...parseProductQuery(sp), category: slug };

  return (
    <Suspense>
      <CatalogView
        title={category.name}
        description={category.description}
        query={query}
        hideCategories
      />
    </Suspense>
  );
}

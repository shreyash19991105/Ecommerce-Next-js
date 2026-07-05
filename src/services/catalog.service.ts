import "server-only";

import { prisma } from "@/lib/prisma";

export interface FilterOption {
  label: string;
  value: string; // slug
  count: number;
}

export interface CatalogFilters {
  categories: FilterOption[];
  brands: FilterOption[];
  priceRange: { min: number; max: number };
}

/** Everything the catalog filter sidebar needs, in one round of queries. */
export async function getCatalogFilters(): Promise<CatalogFilters> {
  const [categories, brands, priceAgg] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { position: "asc" },
      select: { name: true, slug: true, _count: { select: { products: true } } },
    }),
    prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { name: true, slug: true, _count: { select: { products: true } } },
    }),
    prisma.product.aggregate({
      where: { isActive: true },
      _min: { price: true },
      _max: { price: true },
    }),
  ]);

  return {
    categories: categories
      .filter((c) => c._count.products > 0)
      .map((c) => ({ label: c.name, value: c.slug, count: c._count.products })),
    brands: brands
      .filter((b) => b._count.products > 0)
      .map((b) => ({ label: b.name, value: b.slug, count: b._count.products })),
    priceRange: {
      min: Math.floor(priceAgg._min.price?.toNumber() ?? 0),
      max: Math.ceil(priceAgg._max.price?.toNumber() ?? 10000),
    },
  };
}

/** A single category by slug (for category landing pages). */
export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({
    where: { slug },
    select: { id: true, name: true, slug: true, description: true, image: true },
  });
}

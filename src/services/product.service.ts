import "server-only";

import { PRODUCTS_PER_PAGE } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { ProductSummary } from "@/features/products/types";
import type { ListQuery, Paginated } from "@/types";

/** Shared select for list cards — keeps queries lean and consistent. */
const productCardSelect = {
  id: true,
  name: true,
  slug: true,
  price: true,
  compareAtPrice: true,
  isFeatured: true,
  isTrending: true,
  ratingAverage: true,
  ratingCount: true,
  brand: { select: { name: true } },
  images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
  inventory: { select: { quantity: true, reserved: true } },
  variants: { select: { inventory: { select: { quantity: true, reserved: true } } } },
} satisfies Prisma.ProductSelect;

type ProductCardRow = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

/** Map a Prisma row (Decimal/relations) to the serializable card shape. */
function toSummary(p: ProductCardRow): ProductSummary {
  const available = (q?: { quantity: number; reserved: number } | null) =>
    q ? q.quantity - q.reserved > 0 : false;
  const inStock =
    available(p.inventory) || p.variants.some((v) => available(v.inventory));

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price.toNumber(),
    compareAtPrice: p.compareAtPrice ? p.compareAtPrice.toNumber() : null,
    image: p.images[0]?.url ?? null,
    imageAlt: p.images[0]?.alt ?? null,
    brand: p.brand?.name ?? null,
    ratingAverage: p.ratingAverage,
    ratingCount: p.ratingCount,
    inStock,
    isFeatured: p.isFeatured,
    isTrending: p.isTrending,
  };
}

/** Translate a public sort key into a Prisma orderBy clause. */
function orderByFor(sort?: string): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price-asc":
      return [{ price: "asc" }];
    case "price-desc":
      return [{ price: "desc" }];
    case "rating":
      return [{ ratingAverage: "desc" }, { ratingCount: "desc" }];
    case "newest":
      return [{ createdAt: "desc" }];
    default: // relevance: featured first, then newest
      return [{ isFeatured: "desc" }, { createdAt: "desc" }];
  }
}

/** Build a reusable WHERE clause from list filters. */
function whereFor(query: ListQuery): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (query.category) where.category = { slug: query.category };
  if (query.brand?.length) where.brand = { slug: { in: query.brand } };
  if (query.rating) where.ratingAverage = { gte: query.rating };

  if (query.minPrice != null || query.maxPrice != null) {
    where.price = {
      ...(query.minPrice != null ? { gte: query.minPrice } : {}),
      ...(query.maxPrice != null ? { lte: query.maxPrice } : {}),
    };
  }

  if (query.search?.trim()) {
    const term = query.search.trim();
    where.OR = [
      { name: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
      { brand: { name: { contains: term, mode: "insensitive" } } },
      { tags: { has: term.toLowerCase() } },
    ];
  }

  return where;
}

/** Paginated, filtered, sorted product list for catalog pages. */
export async function getProducts(query: ListQuery): Promise<Paginated<ProductSummary>> {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = query.pageSize ?? PRODUCTS_PER_PAGE;
  const where = whereFor(query);

  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: productCardSelect,
      orderBy: orderByFor(query.sort),
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    items: rows.map(toSummary),
    total,
    page,
    pageSize,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

/** A small set of related products (same category, excluding the current one). */
export async function getRelatedProducts(
  productId: string,
  categoryId: string,
  take = 5,
): Promise<ProductSummary[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true, categoryId, id: { not: productId } },
    select: productCardSelect,
    orderBy: [{ ratingAverage: "desc" }],
    take,
  });
  return rows.map(toSummary);
}

/** Featured / trending selections for the home page. */
export async function getFeaturedProducts(take = 8): Promise<ProductSummary[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    select: productCardSelect,
    orderBy: { createdAt: "desc" },
    take,
  });
  return rows.map(toSummary);
}

export async function getTrendingProducts(take = 8): Promise<ProductSummary[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true, isTrending: true },
    select: productCardSelect,
    orderBy: { ratingAverage: "desc" },
    take,
  });
  return rows.map(toSummary);
}

/** Look up several products by id (used by "recently viewed"). */
export async function getProductsByIds(ids: string[]): Promise<ProductSummary[]> {
  if (!ids.length) return [];
  const rows = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    select: productCardSelect,
  });
  const byId = new Map(rows.map((r) => [r.id, toSummary(r)]));
  // Preserve caller ordering.
  return ids.map((id) => byId.get(id)).filter((p): p is ProductSummary => Boolean(p));
}

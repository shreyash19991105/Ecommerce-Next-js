import "server-only";

import { PRODUCTS_PER_PAGE } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { ProductDetail, ProductSummary, SpecItem } from "@/features/products/types";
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

/** Full product detail for the PDP, or null if not found / inactive. */
export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const p = await prisma.product.findFirst({
    where: { slug, isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      price: true,
      compareAtPrice: true,
      sku: true,
      categoryId: true,
      tags: true,
      specifications: true,
      ratingAverage: true,
      ratingCount: true,
      isFeatured: true,
      isTrending: true,
      category: { select: { name: true, slug: true } },
      brand: { select: { name: true, slug: true } },
      images: { orderBy: { position: "asc" }, select: { url: true, alt: true } },
      inventory: { select: { quantity: true, reserved: true } },
      variants: {
        where: { isActive: true },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          name: true,
          price: true,
          options: true,
          inventory: { select: { quantity: true, reserved: true } },
        },
      },
    },
  });

  if (!p) return null;

  const basePrice = p.price.toNumber();
  const avail = (q?: { quantity: number; reserved: number } | null) =>
    q ? Math.max(0, q.quantity - q.reserved) : 0;

  const variants = p.variants.map((v) => {
    const available = avail(v.inventory);
    return {
      id: v.id,
      name: v.name,
      price: v.price ? v.price.toNumber() : basePrice,
      options: (v.options ?? {}) as Record<string, string>,
      available,
      inStock: available > 0,
    };
  });

  // Total availability: sum of variant stock, or product-level stock if no variants.
  const available = variants.length
    ? variants.reduce((sum, v) => sum + v.available, 0)
    : avail(p.inventory);

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: basePrice,
    compareAtPrice: p.compareAtPrice ? p.compareAtPrice.toNumber() : null,
    sku: p.sku,
    categoryId: p.categoryId,
    category: p.category,
    brand: p.brand,
    tags: p.tags,
    specifications: Array.isArray(p.specifications)
      ? (p.specifications as unknown as SpecItem[])
      : [],
    images: p.images,
    variants,
    ratingAverage: p.ratingAverage,
    ratingCount: p.ratingCount,
    available,
    inStock: available > 0,
    isFeatured: p.isFeatured,
    isTrending: p.isTrending,
  };
}

/** All product slugs — for `generateStaticParams` / sitemaps. */
export async function getAllProductSlugs(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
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

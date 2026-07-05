import { PRODUCTS_PER_PAGE } from "@/lib/constants";
import type { ListQuery } from "@/types";

type RawSearchParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

function toNumber(v: string | string[] | undefined): number | undefined {
  const n = Number(first(v));
  return Number.isFinite(n) ? n : undefined;
}

/** Parse Next.js `searchParams` into a validated `ListQuery`. */
export function parseProductQuery(sp: RawSearchParams): ListQuery {
  const brandRaw = sp.brand;
  const brand = brandRaw
    ? (Array.isArray(brandRaw) ? brandRaw : brandRaw.split(",")).filter(Boolean)
    : undefined;

  return {
    page: Math.max(1, toNumber(sp.page) ?? 1),
    pageSize: PRODUCTS_PER_PAGE,
    search: first(sp.search),
    sort: first(sp.sort),
    category: first(sp.category),
    brand,
    minPrice: toNumber(sp.minPrice),
    maxPrice: toNumber(sp.maxPrice),
    rating: toNumber(sp.rating),
  };
}

/** Build a query string from a partial ListQuery, dropping empty values. */
export function buildProductQueryString(query: Partial<ListQuery>): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.sort && query.sort !== "relevance") params.set("sort", query.sort);
  if (query.category) params.set("category", query.category);
  if (query.brand?.length) params.set("brand", query.brand.join(","));
  if (query.minPrice != null) params.set("minPrice", String(query.minPrice));
  if (query.maxPrice != null) params.set("maxPrice", String(query.maxPrice));
  if (query.rating != null) params.set("rating", String(query.rating));
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const s = params.toString();
  return s ? `?${s}` : "";
}

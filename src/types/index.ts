/**
 * Shared, framework-agnostic types used across features. Domain model types
 * (Product, Order, …) are derived from the Prisma client in each feature's
 * own `types.ts` once the schema lands in Step 3.
 */

/** Generic discriminated result for server actions. */
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

/** Standard shape for paginated API/service responses. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/** Common query params for catalog/listing endpoints. */
export interface ListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  category?: string;
  brand?: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
}

/** Next.js 15+ async route params/searchParams. */
export type PageProps<
  Params extends Record<string, string> = Record<string, string>,
  Search extends Record<string, string | string[] | undefined> = Record<
    string,
    string | string[] | undefined
  >,
> = {
  params: Promise<Params>;
  searchParams: Promise<Search>;
};

/** A navigation item used by headers, footers, and sidebars. */
export interface NavItem {
  title: string;
  href: string;
  icon?: string;
  disabled?: boolean;
  external?: boolean;
}

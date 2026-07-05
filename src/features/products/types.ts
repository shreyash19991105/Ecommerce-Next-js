/**
 * Presentation-facing product types. These are what services return to the UI
 * (Prisma `Decimal`/`Date` already mapped to `number`/serializable values).
 */

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  imageAlt: string | null;
  brand: string | null;
  ratingAverage: number;
  ratingCount: number;
  inStock: boolean;
  isFeatured: boolean;
  isTrending: boolean;
}

export interface ProductImageDTO {
  url: string;
  alt: string | null;
}

export interface VariantDetail {
  id: string;
  name: string;
  /** Effective price (variant override or base product price). */
  price: number;
  options: Record<string, string>;
  available: number;
  inStock: boolean;
}

export interface SpecItem {
  key: string;
  value: string;
}

export interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  sku: string | null;
  categoryId: string;
  category: { name: string; slug: string };
  brand: { name: string; slug: string } | null;
  tags: string[];
  specifications: SpecItem[];
  images: ProductImageDTO[];
  variants: VariantDetail[];
  ratingAverage: number;
  ratingCount: number;
  /** Total available units (product-level or summed across variants). */
  available: number;
  inStock: boolean;
  isFeatured: boolean;
  isTrending: boolean;
}

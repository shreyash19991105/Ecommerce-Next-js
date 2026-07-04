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

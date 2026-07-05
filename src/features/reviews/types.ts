export interface ReviewDTO {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  isVerifiedPurchase: boolean;
  createdAt: string; // ISO
  author: { name: string; image: string | null };
}

export interface ReviewSummary {
  average: number;
  total: number;
  /** Count of reviews per star, keyed 1–5. */
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

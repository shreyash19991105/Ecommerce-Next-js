import "server-only";

import { REVIEWS_PER_PAGE } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import type { ReviewDTO, ReviewSummary } from "@/features/reviews/types";
import type { Paginated } from "@/types";

/** Paginated reviews for a product, newest first. */
export async function getProductReviews(
  productId: string,
  { page = 1, pageSize = REVIEWS_PER_PAGE }: { page?: number; pageSize?: number } = {},
): Promise<Paginated<ReviewDTO>> {
  const [rows, total] = await Promise.all([
    prisma.review.findMany({
      where: { productId },
      orderBy: [{ isVerifiedPurchase: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        rating: true,
        title: true,
        comment: true,
        isVerifiedPurchase: true,
        createdAt: true,
        user: { select: { name: true, image: true } },
      },
    }),
    prisma.review.count({ where: { productId } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    items: rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      isVerifiedPurchase: r.isVerifiedPurchase,
      createdAt: r.createdAt.toISOString(),
      author: { name: r.user.name ?? "Anonymous", image: r.user.image },
    })),
    total,
    page,
    pageSize,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

/** Average, total, and per-star distribution for a product. */
export async function getReviewSummary(productId: string): Promise<ReviewSummary> {
  const grouped = await prisma.review.groupBy({
    by: ["rating"],
    where: { productId },
    _count: { rating: true },
  });

  const distribution: ReviewSummary["distribution"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  let sum = 0;
  for (const g of grouped) {
    const star = g.rating as 1 | 2 | 3 | 4 | 5;
    distribution[star] = g._count.rating;
    total += g._count.rating;
    sum += g.rating * g._count.rating;
  }

  return {
    average: total ? Math.round((sum / total) * 10) / 10 : 0,
    total,
    distribution,
  };
}

/** Whether the user already reviewed this product. */
export async function hasUserReviewed(productId: string, userId: string): Promise<boolean> {
  const existing = await prisma.review.findUnique({
    where: { productId_userId: { productId, userId } },
    select: { id: true },
  });
  return Boolean(existing);
}

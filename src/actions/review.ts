"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ROUTES } from "@/lib/constants";
import { reviewSchema } from "@/features/reviews/schemas";
import type { ActionResult } from "@/types";

/** Submit a product review (one per user per product). */
export async function createReviewAction(input: unknown): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Please sign in to write a review." };

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { productId, rating, title, comment } = parsed.data;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, slug: true },
  });
  if (!product) return { success: false, error: "Product not found." };

  const existing = await prisma.review.findUnique({
    where: { productId_userId: { productId, userId: user.id } },
    select: { id: true },
  });
  if (existing) return { success: false, error: "You’ve already reviewed this product." };

  // Verified purchase = the user has a non-cancelled order containing this product.
  const purchased = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: { userId: user.id, status: { not: "CANCELLED" } },
    },
    select: { id: true },
  });

  // Create the review and refresh the product's denormalized rating atomically.
  await prisma.$transaction(async (tx) => {
    await tx.review.create({
      data: {
        productId,
        userId: user.id,
        rating,
        title: title || null,
        comment,
        isVerifiedPurchase: Boolean(purchased),
      },
    });

    const agg = await tx.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await tx.product.update({
      where: { id: productId },
      data: {
        ratingAverage: Math.round((agg._avg.rating ?? 0) * 10) / 10,
        ratingCount: agg._count.rating,
      },
    });
  });

  revalidatePath(ROUTES.product(product.slug));
  return { success: true, data: undefined };
}

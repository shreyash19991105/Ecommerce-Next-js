import Link from "next/link";
import { BadgeCheck } from "lucide-react";

import { RatingStars } from "@/components/shared/rating-stars";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { ROUTES } from "@/lib/constants";
import { getCurrentUser } from "@/lib/session";
import { getProductReviews, getReviewSummary, hasUserReviewed } from "@/services/review.service";
import { formatDate, getInitials } from "@/utils/format";
import { ReviewForm } from "@/features/reviews/components/review-form";

/** Reviews section: summary + distribution, submit form, and the review list. */
export async function ProductReviews({ productId }: { productId: string }) {
  const [summary, reviews, user] = await Promise.all([
    getReviewSummary(productId),
    getProductReviews(productId, { page: 1 }),
    getCurrentUser(),
  ]);
  const alreadyReviewed = user ? await hasUserReviewed(productId, user.id) : false;

  return (
    <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
      {/* Summary + form */}
      <div className="space-y-6">
        <div className="rounded-xl border p-5">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-4xl font-bold">{summary.average.toFixed(1)}</div>
              <RatingStars value={summary.average} size="md" />
              <div className="mt-1 text-xs text-muted-foreground">{summary.total} reviews</div>
            </div>
            <div className="flex-1 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = summary.distribution[star as 1 | 2 | 3 | 4 | 5];
                const pct = summary.total ? (count / summary.total) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-3 tabular-nums">{star}</span>
                    <Progress value={pct} className="h-2 flex-1" />
                    <span className="w-6 text-right tabular-nums text-muted-foreground">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-xl border p-5">
          <h3 className="mb-3 font-semibold">Write a review</h3>
          {!user ? (
            <p className="text-sm text-muted-foreground">
              <Link href={ROUTES.login} className="font-medium text-foreground underline-offset-4 hover:underline">
                Sign in
              </Link>{" "}
              to share your thoughts on this product.
            </p>
          ) : alreadyReviewed ? (
            <p className="text-sm text-muted-foreground">You’ve already reviewed this product. Thank you!</p>
          ) : (
            <ReviewForm productId={productId} />
          )}
        </div>
      </div>

      {/* List */}
      <div className="space-y-6">
        {reviews.items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reviews yet — be the first to review this product.</p>
        ) : (
          reviews.items.map((r) => (
            <article key={r.id} className="border-b pb-6 last:border-0">
              <div className="flex items-center gap-3">
                <Avatar className="size-9">
                  {r.author.image && <AvatarImage src={r.author.image} alt={r.author.name} />}
                  <AvatarFallback>{getInitials(r.author.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{r.author.name}</span>
                    {r.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-xs text-success">
                        <BadgeCheck className="size-3.5" /> Verified purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <RatingStars value={r.rating} />
                    <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
                  </div>
                </div>
              </div>
              {r.title && <h4 className="mt-3 text-sm font-semibold">{r.title}</h4>}
              {r.comment && <p className="mt-1 text-sm text-muted-foreground">{r.comment}</p>}
            </article>
          ))
        )}
      </div>
    </div>
  );
}

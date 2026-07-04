import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

interface RatingStarsProps {
  /** Average rating, 0–5 (fractional allowed). */
  value: number;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}

/** Read-only star rating with a half-star fill via width clipping. */
export function RatingStars({ value, count, size = "sm", className }: RatingStarsProps) {
  const clamped = Math.max(0, Math.min(5, value));
  const dim = size === "sm" ? "size-3.5" : "size-5";

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div
        className="relative inline-flex"
        role="img"
        aria-label={`Rated ${clamped.toFixed(1)} out of 5`}
      >
        <div className="flex text-muted-foreground/30">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={dim} />
          ))}
        </div>
        <div
          className="absolute inset-0 flex overflow-hidden text-amber-400"
          style={{ width: `${(clamped / 5) * 100}%` }}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={cn(dim, "shrink-0 fill-current")} />
          ))}
        </div>
      </div>
      {typeof count === "number" && (
        <span className="text-xs text-muted-foreground">({count})</span>
      )}
    </div>
  );
}

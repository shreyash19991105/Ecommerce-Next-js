import { cn } from "@/lib/utils";
import { discountPercent, formatCurrency } from "@/utils/format";

interface PriceProps {
  value: number;
  compareAt?: number | null;
  className?: string;
  showDiscount?: boolean;
}

/** Displays a price with an optional struck-through MRP and discount badge. */
export function Price({ value, compareAt, className, showDiscount = true }: PriceProps) {
  const hasDiscount = typeof compareAt === "number" && compareAt > value;
  const off = hasDiscount ? discountPercent(compareAt, value) : 0;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2", className)}>
      <span className="font-semibold">{formatCurrency(value)}</span>
      {hasDiscount && (
        <>
          <span className="text-sm text-muted-foreground line-through">
            {formatCurrency(compareAt)}
          </span>
          {showDiscount && (
            <span className="text-sm font-medium text-success">{off}% off</span>
          )}
        </>
      )}
    </div>
  );
}

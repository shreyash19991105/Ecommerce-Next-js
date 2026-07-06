"use client";

import { Check, Loader2 } from "lucide-react";
import Link from "next/link";

import { CouponForm } from "@/features/cart/components/coupon-form";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { FREE_SHIPPING_THRESHOLD, ROUTES } from "@/lib/constants";
import { formatCurrency } from "@/utils/format";
import type { AppliedCoupon } from "@/features/cart/types";
import type { CartTotals } from "@/lib/cart";

interface CartSummaryProps {
  totals: CartTotals;
  coupon: AppliedCoupon | null;
  couponError: string | null;
  pending: boolean;
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={accent ? "font-medium text-success" : ""}>{value}</span>
    </div>
  );
}

export function CartSummary({ totals, coupon, couponError, pending }: CartSummaryProps) {
  const progress = Math.min(100, (totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="space-y-5 rounded-xl border p-5">
      <h2 className="text-lg font-semibold">Order summary</h2>

      {/* Free shipping progress */}
      <div className="space-y-2">
        {totals.freeShippingRemaining > 0 ? (
          <p className="text-sm text-muted-foreground">
            Add <strong>{formatCurrency(totals.freeShippingRemaining)}</strong> more for free shipping.
          </p>
        ) : (
          <p className="flex items-center gap-1.5 text-sm text-success">
            <Check className="size-4" /> You’ve unlocked free shipping!
          </p>
        )}
        <Progress value={progress} className="h-2" />
      </div>

      <CouponForm coupon={coupon} error={couponError} pending={pending} />

      <Separator />

      <div className="space-y-2">
        <Row label="Subtotal" value={formatCurrency(totals.subtotal)} />
        {totals.discount > 0 && (
          <Row label="Discount" value={`- ${formatCurrency(totals.discount)}`} accent />
        )}
        <Row label="Tax (GST 18%)" value={formatCurrency(totals.tax)} />
        <Row
          label="Shipping"
          value={totals.shipping === 0 ? "Free" : formatCurrency(totals.shipping)}
        />
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <span className="font-semibold">Total</span>
        <span className="text-xl font-bold">{formatCurrency(totals.total)}</span>
      </div>

      <Button asChild size="lg" className="w-full" disabled={pending}>
        <Link href={ROUTES.checkout}>
          {pending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          Proceed to checkout
        </Link>
      </Button>

      <Button asChild variant="ghost" className="w-full">
        <Link href={ROUTES.products}>Continue shopping</Link>
      </Button>
    </div>
  );
}

"use client";

import { Tag, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/features/cart/store";
import type { AppliedCoupon } from "@/features/cart/types";

interface CouponFormProps {
  coupon: AppliedCoupon | null;
  error: string | null;
  pending: boolean;
}

export function CouponForm({ coupon, error, pending }: CouponFormProps) {
  const appliedCode = useCartStore((s) => s.couponCode);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const [value, setValue] = useState("");

  if (coupon) {
    return (
      <div className="flex items-center justify-between rounded-md border border-success/40 bg-success/10 px-3 py-2 text-sm">
        <span className="flex items-center gap-2 text-success">
          <Tag className="size-4" />
          <strong>{coupon.code}</strong> applied
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="size-6"
          aria-label="Remove coupon"
          onClick={() => setCoupon(null)}
        >
          <X className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) setCoupon(value.trim().toUpperCase());
      }}
      className="space-y-1.5"
    >
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Coupon code"
          aria-label="Coupon code"
          className="uppercase"
        />
        <Button type="submit" variant="outline" disabled={pending || !value.trim()}>
          Apply
        </Button>
      </div>
      {/* Show the error only if a code is currently attempted. */}
      {appliedCode && error && <p className={cn("text-xs text-destructive")}>{error}</p>}
    </form>
  );
}

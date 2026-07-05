"use client";

import { useEffect, useState } from "react";

import { Slider } from "@/components/ui/slider";
import { formatCurrency } from "@/utils/format";
import { useCatalogParams } from "@/features/products/hooks/use-catalog-params";

interface PriceSliderProps {
  min: number;
  max: number;
}

/** Dual-handle price range filter. Commits to the URL after the user releases. */
export function PriceSlider({ min, max }: PriceSliderProps) {
  const { searchParams, setParam } = useCatalogParams();

  const currentMin = Number(searchParams.get("minPrice") ?? min);
  const currentMax = Number(searchParams.get("maxPrice") ?? max);
  const [range, setRange] = useState<[number, number]>([currentMin, currentMax]);

  // Keep local state in sync when the URL changes externally (e.g. Clear all).
  useEffect(() => {
    setRange([currentMin, currentMax]);
  }, [currentMin, currentMax]);

  function commit([lo, hi]: number[]) {
    setParam("minPrice", lo > min ? String(lo) : null);
    setParam("maxPrice", hi < max ? String(hi) : null);
  }

  return (
    <div className="space-y-3">
      <Slider
        min={min}
        max={max}
        step={Math.max(1, Math.round((max - min) / 100))}
        value={range}
        onValueChange={(v) => setRange([v[0], v[1]])}
        onValueCommit={commit}
        aria-label="Price range"
      />
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{formatCurrency(range[0], { maximumFractionDigits: 0 })}</span>
        <span>{formatCurrency(range[1], { maximumFractionDigits: 0 })}</span>
      </div>
    </div>
  );
}

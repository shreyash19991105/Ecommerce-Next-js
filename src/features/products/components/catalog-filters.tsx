"use client";

import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { CatalogFilters as Filters } from "@/services/catalog.service";
import { PriceSlider } from "@/features/products/components/price-slider";
import { useCatalogParams } from "@/features/products/hooks/use-catalog-params";

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b py-5 first:pt-0">
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      {children}
    </div>
  );
}

interface CatalogFiltersProps {
  filters: Filters;
  /** When rendered on a category page, hide the category group. */
  hideCategories?: boolean;
}

export function CatalogFilters({ filters, hideCategories }: CatalogFiltersProps) {
  const { searchParams, setParam, toggleInList, clearAll } = useCatalogParams();

  const activeCategory = searchParams.get("category");
  const activeBrands = (searchParams.get("brand")?.split(",") ?? []).filter(Boolean);
  const activeRating = searchParams.get("rating");

  const hasActive =
    activeCategory ||
    activeBrands.length > 0 ||
    activeRating ||
    searchParams.get("minPrice") ||
    searchParams.get("maxPrice");

  return (
    <div className="text-sm">
      <div className="flex items-center justify-between pb-2">
        <span className="font-semibold">Filters</span>
        {hasActive && (
          <Button variant="ghost" size="sm" className="h-auto p-0 text-xs" onClick={clearAll}>
            Clear all
          </Button>
        )}
      </div>

      {!hideCategories && (
        <FilterGroup title="Category">
          <ul className="space-y-1.5">
            {filters.categories.map((c) => {
              const active = activeCategory === c.value;
              return (
                <li key={c.value}>
                  <button
                    type="button"
                    onClick={() => setParam("category", active ? null : c.value)}
                    className={cn(
                      "flex w-full items-center justify-between rounded px-1 py-0.5 text-left hover:text-foreground",
                      active ? "font-medium text-foreground" : "text-muted-foreground",
                    )}
                    aria-pressed={active}
                  >
                    <span>{c.label}</span>
                    <span className="text-xs text-muted-foreground">{c.count}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </FilterGroup>
      )}

      <FilterGroup title="Brand">
        <div className="space-y-2">
          {filters.brands.map((b) => {
            const checked = activeBrands.includes(b.value);
            return (
              <div key={b.value} className="flex items-center gap-2">
                <Checkbox
                  id={`brand-${b.value}`}
                  checked={checked}
                  onCheckedChange={() => toggleInList("brand", b.value)}
                />
                <Label
                  htmlFor={`brand-${b.value}`}
                  className="flex flex-1 cursor-pointer items-center justify-between font-normal"
                >
                  <span>{b.label}</span>
                  <span className="text-xs text-muted-foreground">{b.count}</span>
                </Label>
              </div>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Price">
        <PriceSlider min={filters.priceRange.min} max={filters.priceRange.max} />
      </FilterGroup>

      <FilterGroup title="Rating">
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((r) => {
            const active = activeRating === String(r);
            return (
              <button
                key={r}
                type="button"
                onClick={() => setParam("rating", active ? null : String(r))}
                className={cn(
                  "flex w-full items-center gap-1 rounded px-1 py-0.5 hover:text-foreground",
                  active ? "font-medium text-foreground" : "text-muted-foreground",
                )}
                aria-pressed={active}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn("size-4", i < r ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30")}
                  />
                ))}
                <span className="ml-1 text-xs">&amp; up</span>
              </button>
            );
          })}
        </div>
      </FilterGroup>
    </div>
  );
}

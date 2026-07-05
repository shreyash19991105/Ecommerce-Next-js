"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SORT_OPTIONS } from "@/lib/constants";
import { useCatalogParams } from "@/features/products/hooks/use-catalog-params";

export function SortSelect() {
  const { searchParams, setParam } = useCatalogParams();
  const value = searchParams.get("sort") ?? "relevance";

  return (
    <Select value={value} onValueChange={(v) => setParam("sort", v === "relevance" ? null : v)}>
      <SelectTrigger className="w-[180px]" aria-label="Sort products">
        <SelectValue placeholder="Sort by" />
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { CatalogFilters as Filters } from "@/services/catalog.service";
import { CatalogFilters } from "@/features/products/components/catalog-filters";

/** Filter sidebar in a drawer for small screens. */
export function MobileFilters({
  filters,
  hideCategories,
}: {
  filters: Filters;
  hideCategories?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden">
          <SlidersHorizontal className="mr-2 size-4" /> Filters
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>
        <div className="px-4 pb-8">
          <CatalogFilters filters={filters} hideCategories={hideCategories} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ROUTES } from "@/lib/constants";
import type { NavCategory } from "@/services/category.service";

interface MobileNavProps {
  categories: NavCategory[];
}

/** Slide-in navigation for small screens. */
export function MobileNav({ categories }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-2">
          <Link
            href={ROUTES.products}
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            All products
          </Link>
          <div className="mt-2 px-3 text-xs font-semibold uppercase text-muted-foreground">
            Categories
          </div>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={ROUTES.category(c.slug)}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm hover:bg-accent"
            >
              {c.name}
            </Link>
          ))}
          <div className="my-2 h-px bg-border" />
          <Link
            href={ROUTES.wishlist}
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-2 text-sm hover:bg-accent"
          >
            Wishlist
          </Link>
          <Link
            href={ROUTES.orders}
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-2 text-sm hover:bg-accent"
          >
            Orders
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
}

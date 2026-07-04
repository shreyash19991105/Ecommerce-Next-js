import { Heart, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SearchBar } from "@/components/layout/search-bar";
import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants";
import { getCurrentUser } from "@/lib/session";
import { getNavCategories } from "@/services/category.service";

/** Sticky storefront header. Server-rendered; interactive parts are islands. */
export async function Header() {
  const [user, categories] = await Promise.all([getCurrentUser(), getNavCategories()]);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <Container className="flex h-16 items-center gap-3">
        <MobileNav categories={categories} />

        <Link href={ROUTES.home} className="shrink-0 text-xl font-bold tracking-tight">
          {siteConfig.name}
        </Link>

        {/* Primary categories (desktop) */}
        <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Categories">
          <Button asChild variant="ghost" size="sm">
            <Link href={ROUTES.products}>All</Link>
          </Button>
          {categories.slice(0, 5).map((c) => (
            <Button key={c.id} asChild variant="ghost" size="sm">
              <Link href={ROUTES.category(c.slug)}>{c.name}</Link>
            </Button>
          ))}
        </nav>

        <div className="mx-2 hidden max-w-md flex-1 md:block">
          <Suspense>
            <SearchBar />
          </Suspense>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <Button asChild variant="ghost" size="icon" aria-label="Wishlist">
            <Link href={ROUTES.wishlist}>
              <Heart className="size-5" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label="Cart">
            <Link href={ROUTES.cart}>
              <ShoppingBag className="size-5" />
            </Link>
          </Button>
          <UserMenu user={user} />
        </div>
      </Container>

      {/* Mobile search row */}
      <Container className="pb-3 md:hidden">
        <Suspense>
          <SearchBar />
        </Suspense>
      </Container>
    </header>
  );
}

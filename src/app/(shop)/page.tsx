import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

/**
 * Temporary landing page — validates theming, tokens, and the provider tree.
 * Replaced by the full home experience (hero, featured products, …) in Step 5/6.
 */
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <span className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
        Step 2 · Architecture ready
      </span>
      <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl">
        Build. Shop. Ship. <span className="text-muted-foreground">Faster.</span>
      </h1>
      <p className="max-w-xl text-pretty text-muted-foreground">
        The NextShop foundation is in place — feature-based architecture, type-safe env,
        Prisma client, design tokens, and providers are wired up.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link href={ROUTES.products}>Browse products</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href={ROUTES.admin}>Admin dashboard</Link>
        </Button>
      </div>
    </main>
  );
}

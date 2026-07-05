import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";

import { Container } from "@/components/layout/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductGrid } from "@/features/products/components/product-grid";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { requireUser } from "@/lib/session";
import { getWishlistProducts } from "@/services/wishlist.service";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const user = await requireUser(ROUTES.wishlist);
  const products = await getWishlistProducts(user.id);

  return (
    <Container className="py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Your wishlist</h1>

      {products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart on any product to save it here for later."
          action={
            <Button asChild>
              <Link href={ROUTES.products}>Discover products</Link>
            </Button>
          }
        />
      ) : (
        <ProductGrid products={products} />
      )}
    </Container>
  );
}

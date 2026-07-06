import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { getCurrentUser } from "@/lib/session";
import { getWishlistProductIds } from "@/services/wishlist.service";
import { CartSync } from "@/features/cart/components/cart-sync";
import { WishlistHydrator } from "@/features/wishlist/components/wishlist-hydrator";

/**
 * Storefront layout: sticky header + footer around all shop pages. Also seeds
 * the client wishlist store from the session so hearts + the header count are
 * correct on first paint.
 */
export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const wishlistIds = user ? await getWishlistProductIds(user.id) : [];

  return (
    <div className="flex min-h-full flex-col">
      <WishlistHydrator ids={wishlistIds} />
      <CartSync isAuthenticated={Boolean(user)} />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

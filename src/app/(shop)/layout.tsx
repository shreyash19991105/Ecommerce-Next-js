import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

/**
 * Storefront layout: sticky header + footer around all shop pages. Route groups
 * keep this URL-transparent — a page at `(shop)/products/page.tsx` still
 * resolves to `/products`.
 */
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

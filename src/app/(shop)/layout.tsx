/**
 * Storefront layout. The site header and footer will be mounted here in
 * Step 5 (UI components). Route groups keep this URL-transparent: a page at
 * `(shop)/products/page.tsx` still resolves to `/products`.
 */
export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-full flex-col">{children}</div>;
}

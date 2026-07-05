import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Suspense } from "react";

import { Container } from "@/components/layout/container";
import { ProductGridSkeleton } from "@/components/shared/product-card-skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CURRENCY, ROUTES } from "@/lib/constants";
import { siteConfig } from "@/config/site";
import { getProductBySlug, getRelatedProducts } from "@/services/product.service";
import { ProductGallery } from "@/features/products/components/product-gallery";
import { ProductGrid } from "@/features/products/components/product-grid";
import { ProductPurchasePanel } from "@/features/products/components/product-purchase-panel";
import { RecentlyViewed } from "@/features/products/components/recently-viewed";
import { ProductReviews } from "@/features/reviews/components/product-reviews";
import type { PageProps } from "@/types";

export async function generateMetadata({ params }: PageProps<{ slug: string }>): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };

  const image = product.images[0]?.url;
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 160),
      images: image ? [{ url: image }] : undefined,
      type: "website",
    },
    alternates: { canonical: ROUTES.product(product.slug) },
  };
}

/** Related products stream in behind a skeleton. */
async function RelatedProducts({ productId, categoryId }: { productId: string; categoryId: string }) {
  const related = await getRelatedProducts(productId, categoryId, 5);
  if (related.length === 0) return null;
  return (
    <section className="mt-16">
      <h2 className="mb-6 text-xl font-bold tracking-tight">You may also like</h2>
      <ProductGrid products={related} className="lg:grid-cols-5" />
    </section>
  );
}

export default async function ProductPage({ params }: PageProps<{ slug: string }>) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  // Structured data for rich search results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => i.url),
    sku: product.sku ?? undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: CURRENCY,
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${siteConfig.url}${ROUTES.product(product.slug)}`,
    },
    aggregateRating:
      product.ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.ratingAverage,
            reviewCount: product.ratingCount,
          }
        : undefined,
  };

  return (
    <Container className="py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
        <Link href={ROUTES.home} className="hover:text-foreground">Home</Link>
        <ChevronRight className="size-3.5" />
        <Link href={ROUTES.category(product.category.slug)} className="hover:text-foreground">
          {product.category.name}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      {/* Gallery + purchase */}
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductGallery images={product.images} name={product.name} />
        <ProductPurchasePanel product={product} />
      </div>

      {/* Details tabs */}
      <div className="mt-12">
        <Tabs defaultValue="description">
          <TabsList>
            <TabsTrigger value="description">Description</TabsTrigger>
            {product.specifications.length > 0 && (
              <TabsTrigger value="specs">Specifications</TabsTrigger>
            )}
            <TabsTrigger value="reviews">Reviews ({product.ratingCount})</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="max-w-3xl pt-6 text-sm leading-relaxed text-muted-foreground">
            <p className="whitespace-pre-line">{product.description}</p>
            {product.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {product.tags.map((t) => (
                  <span key={t} className="rounded-full bg-muted px-3 py-1 text-xs">#{t}</span>
                ))}
              </div>
            )}
          </TabsContent>

          {product.specifications.length > 0 && (
            <TabsContent value="specs" className="pt-6">
              <dl className="max-w-2xl divide-y rounded-lg border">
                {product.specifications.map((s) => (
                  <div key={s.key} className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                    <dt className="font-medium text-muted-foreground">{s.key}</dt>
                    <dd className="col-span-2">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </TabsContent>
          )}

          <TabsContent value="reviews" className="pt-8">
            <ProductReviews productId={product.id} />
          </TabsContent>
        </Tabs>
      </div>

      <Suspense fallback={<div className="mt-16"><ProductGridSkeleton count={5} /></div>}>
        <RelatedProducts productId={product.id} categoryId={product.categoryId} />
      </Suspense>

      <RecentlyViewed currentId={product.id} />
    </Container>
  );
}

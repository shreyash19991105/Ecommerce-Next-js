import { Camera, Globe, MessageCircle } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { siteConfig } from "@/config/site";
import { ROUTES } from "@/lib/constants";

const footerLinks = {
  Shop: [
    { label: "All products", href: ROUTES.products },
    { label: "Featured", href: `${ROUTES.products}?featured=true` },
    { label: "Deals", href: `${ROUTES.products}?sort=price-asc` },
    { label: "Wishlist", href: ROUTES.wishlist },
  ],
  Account: [
    { label: "My account", href: ROUTES.account },
    { label: "Orders", href: ROUTES.orders },
    { label: "Sign in", href: ROUTES.login },
    { label: "Register", href: ROUTES.register },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
  ],
};

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-muted/30">
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold">{siteConfig.name}</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">{siteConfig.description}</p>
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium">Join our newsletter</p>
            <NewsletterForm />
          </div>
          <div className="mt-4 flex gap-3 text-muted-foreground">
            <Link href={siteConfig.links.twitter} aria-label="Twitter" className="hover:text-foreground">
              <MessageCircle className="size-5" />
            </Link>
            <Link href={siteConfig.links.instagram} aria-label="Instagram" className="hover:text-foreground">
              <Camera className="size-5" />
            </Link>
            <Link href={siteConfig.links.github} aria-label="GitHub" className="hover:text-foreground">
              <Globe className="size-5" />
            </Link>
          </div>
        </div>

        {Object.entries(footerLinks).map(([heading, links]) => (
          <div key={heading}>
            <h3 className="text-sm font-semibold">{heading}</h3>
            <ul className="mt-3 space-y-2">
              {links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-muted-foreground hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>

      <div className="border-t py-6">
        <Container className="flex flex-col items-center justify-between gap-2 text-sm text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p>Built with Next.js, Prisma & Tailwind CSS.</p>
        </Container>
      </div>
    </footer>
  );
}

import { clientEnv } from "@/lib/env";

/** Static site metadata used for SEO, headers, and footers. */
export const siteConfig = {
  name: clientEnv.NEXT_PUBLIC_APP_NAME,
  description:
    "NextShop — a modern, fast, and secure online store built with Next.js. Shop electronics, fashion, and more with fast checkout and free returns.",
  url: clientEnv.NEXT_PUBLIC_APP_URL,
  ogImage: "/og-image.png",
  keywords: [
    "ecommerce",
    "online shopping",
    "nextjs store",
    "electronics",
    "fashion",
    "NextShop",
  ],
  links: {
    twitter: "https://twitter.com",
    github: "https://github.com",
    instagram: "https://instagram.com",
  },
  contact: {
    email: "support@nextshop.dev",
    phone: "+91 00000 00000",
  },
} as const;

export type SiteConfig = typeof siteConfig;

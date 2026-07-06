/** Application-wide constants and tunable defaults. */

/** Default currency for pricing and Razorpay (INR uses paise as minor units). */
export const CURRENCY = "INR" as const;
export const CURRENCY_LOCALE = "en-IN" as const;

/** Catalog pagination. */
export const PRODUCTS_PER_PAGE = 12;
export const REVIEWS_PER_PAGE = 8;
export const ORDERS_PER_PAGE = 10;

/** Cart / checkout business rules. */
export const TAX_RATE = 0.18; // 18% GST
export const FREE_SHIPPING_THRESHOLD = 999; // in major currency units
export const DEFAULT_SHIPPING_FEE = 79;

/** Recently viewed products kept in local storage. */
export const RECENTLY_VIEWED_LIMIT = 8;

/** Shipping methods offered at checkout. `fee` is a flat surcharge. */
export const SHIPPING_METHODS = [
  {
    id: "standard",
    label: "Standard",
    description: "3–5 business days",
    fee: 0, // uses the free-shipping / DEFAULT_SHIPPING_FEE rule
    etaDays: 5,
  },
  {
    id: "express",
    label: "Express",
    description: "1–2 business days",
    fee: 149,
    etaDays: 2,
  },
] as const;

export type ShippingMethodId = (typeof SHIPPING_METHODS)[number]["id"];

/** Payment methods. */
export const PAYMENT_METHODS = [
  { id: "RAZORPAY", label: "Pay online", description: "UPI, cards, netbanking & wallets" },
  { id: "COD", label: "Cash on delivery", description: "Pay when your order arrives" },
] as const;

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]["id"];

/** Sorting options exposed in the catalog UI. */
export const SORT_OPTIONS = [
  { label: "Relevance", value: "relevance" },
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Top Rated", value: "rating" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

/** Canonical route map — avoids stringly-typed hrefs across the app. */
export const ROUTES = {
  home: "/",
  products: "/products",
  product: (slug: string) => `/products/${slug}`,
  category: (slug: string) => `/categories/${slug}`,
  cart: "/cart",
  wishlist: "/wishlist",
  checkout: "/checkout",
  orders: "/account/orders",
  order: (id: string) => `/account/orders/${id}`,
  account: "/account",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  admin: "/admin",
} as const;

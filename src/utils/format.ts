import { CURRENCY, CURRENCY_LOCALE } from "@/lib/constants";

/**
 * Format a numeric amount (in major currency units) as localized currency.
 * `formatCurrency(1499)` -> "₹1,499.00"
 */
export function formatCurrency(
  amount: number,
  options: { currency?: string; locale?: string; maximumFractionDigits?: number } = {},
): string {
  const {
    currency = CURRENCY,
    locale = CURRENCY_LOCALE,
    maximumFractionDigits = 2,
  } = options;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits,
  }).format(amount);
}

/** Convert major units to minor units (e.g. rupees -> paise) for Razorpay. */
export function toMinorUnits(amount: number): number {
  return Math.round(amount * 100);
}

/** Convert minor units back to major units. */
export function fromMinorUnits(amount: number): number {
  return amount / 100;
}

/** Format a date as e.g. "3 Jul 2026". */
export function formatDate(date: Date | string | number, locale = CURRENCY_LOCALE): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

/** Format a date with time, e.g. "3 Jul 2026, 4:35 PM". */
export function formatDateTime(date: Date | string | number, locale = CURRENCY_LOCALE): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(date));
}

/** Compute a discount percentage from original and sale prices. */
export function discountPercent(original: number, sale: number): number {
  if (original <= 0 || sale >= original) return 0;
  return Math.round(((original - sale) / original) * 100);
}

/** Truncate text to a max length, appending an ellipsis. */
export function truncate(text: string, max = 120): string {
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

/** URL-safe slug from an arbitrary string. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Human-friendly initials for avatars, e.g. "John Doe" -> "JD". */
export function getInitials(name?: string | null): string {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");
}

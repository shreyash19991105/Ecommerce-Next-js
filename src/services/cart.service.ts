import "server-only";

import { prisma } from "@/lib/prisma";
import type { MinimalCartLine, ResolvedCartItem } from "@/features/cart/types";

/** Alias kept for readability within this service. */
export type MinimalLine = MinimalCartLine;

export interface ResolvedCart {
  items: ResolvedCartItem[];
  subtotal: number;
}

const key = (productId: string, variantId?: string | null) => `${productId}:${variantId ?? "default"}`;

const available = (q?: { quantity: number; reserved: number } | null) =>
  q ? Math.max(0, q.quantity - q.reserved) : 0;

/**
 * Resolve client-supplied cart lines against the database. This is the single
 * source of truth for prices and stock — client prices are ignored. Invalid or
 * out-of-stock lines are dropped; over-quantity lines are clamped.
 */
export async function resolveCartLines(lines: MinimalLine[]): Promise<ResolvedCart> {
  const wanted = lines.filter((l) => l.quantity > 0);
  if (wanted.length === 0) return { items: [], subtotal: 0 };

  const productIds = [...new Set(wanted.map((l) => l.productId))];

  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      price: true,
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
      inventory: { select: { quantity: true, reserved: true } },
      variants: {
        select: {
          id: true,
          name: true,
          price: true,
          isActive: true,
          inventory: { select: { quantity: true, reserved: true } },
        },
      },
    },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const items: ResolvedCartItem[] = [];
  for (const line of wanted) {
    const product = byId.get(line.productId);
    if (!product) continue; // product removed / inactive

    let price = product.price.toNumber();
    let maxQty = available(product.inventory);
    let variantName: string | null = null;

    if (line.variantId) {
      const variant = product.variants.find((v) => v.id === line.variantId);
      if (!variant || !variant.isActive) continue;
      price = variant.price ? variant.price.toNumber() : price;
      maxQty = available(variant.inventory);
      variantName = variant.name;
    }

    if (maxQty <= 0) continue; // out of stock
    const quantity = Math.min(line.quantity, maxQty);

    items.push({
      id: key(product.id, line.variantId),
      productId: product.id,
      variantId: line.variantId ?? null,
      name: product.name,
      slug: product.slug,
      image: product.images[0]?.url ?? null,
      variantName,
      price,
      quantity,
      maxQty,
      lineTotal: Math.round(price * quantity * 100) / 100,
      adjusted: quantity !== line.quantity,
    });
  }

  const subtotal = Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;
  return { items, subtotal };
}

/** The user's persisted cart as minimal lines. */
export async function getUserCartLines(userId: string): Promise<MinimalLine[]> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    select: { items: { select: { productId: true, variantId: true, quantity: true } } },
  });
  return cart?.items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })) ?? [];
}

/** Replace the user's cart with the given lines (idempotent sync). */
export async function replaceUserCart(userId: string, lines: MinimalLine[]): Promise<void> {
  const cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
    select: { id: true },
  });

  await prisma.$transaction([
    prisma.cartItem.deleteMany({ where: { cartId: cart.id } }),
    ...(lines.length
      ? [
          prisma.cartItem.createMany({
            data: lines
              .filter((l) => l.quantity > 0)
              .map((l) => ({
                cartId: cart.id,
                productId: l.productId,
                variantId: l.variantId ?? null,
                quantity: l.quantity,
              })),
          }),
        ]
      : []),
  ]);
}

/** Merge guest lines into the user's cart (summing quantities per key). */
export async function mergeGuestIntoUserCart(
  userId: string,
  guestLines: MinimalLine[],
): Promise<MinimalLine[]> {
  const existing = await getUserCartLines(userId);
  const merged = new Map<string, MinimalLine>();

  for (const l of [...existing, ...guestLines]) {
    if (l.quantity <= 0) continue;
    const k = key(l.productId, l.variantId);
    const prev = merged.get(k);
    merged.set(k, {
      productId: l.productId,
      variantId: l.variantId ?? null,
      quantity: (prev?.quantity ?? 0) + l.quantity,
    });
  }

  const lines = [...merged.values()];
  await replaceUserCart(userId, lines);
  return lines;
}

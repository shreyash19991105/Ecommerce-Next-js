"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/types";

/** Add or remove a product from the current user's wishlist. */
export async function toggleWishlistAction(
  productId: string,
): Promise<ActionResult<{ inWishlist: boolean }>> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "Please sign in to save items to your wishlist." };
  }

  // Ensure the user has a wishlist (older/OAuth accounts may not).
  const wishlist = await prisma.wishlist.upsert({
    where: { userId: user.id },
    create: { userId: user.id },
    update: {},
    select: { id: true },
  });

  const existing = await prisma.wishlistItem.findUnique({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    select: { id: true },
  });

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
  } else {
    await prisma.wishlistItem.create({ data: { wishlistId: wishlist.id, productId } });
  }

  revalidatePath("/wishlist");
  return { success: true, data: { inWishlist: !existing } };
}

/** Remove a single item (used by the wishlist page). */
export async function removeFromWishlistAction(productId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not signed in." };

  await prisma.wishlistItem.deleteMany({
    where: { productId, wishlist: { userId: user.id } },
  });

  revalidatePath("/wishlist");
  return { success: true, data: undefined };
}

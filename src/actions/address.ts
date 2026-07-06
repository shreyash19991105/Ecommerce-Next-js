"use server";

import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { addressSchema } from "@/features/account/schemas";
import type { ActionResult } from "@/types";

/** Create or update an address for the current user. */
export async function saveAddressAction(input: unknown): Promise<ActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not signed in." };

  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { id, isDefault, line2, ...rest } = parsed.data;
  const data = { ...rest, line2: line2 || null };

  // If this is being set as default, unset the others first.
  if (isDefault) {
    await prisma.address.updateMany({
      where: { userId: user.id, isDefault: true },
      data: { isDefault: false },
    });
  }

  let saved;
  if (id) {
    // Ensure the address belongs to the user before updating.
    const owned = await prisma.address.findFirst({ where: { id, userId: user.id }, select: { id: true } });
    if (!owned) return { success: false, error: "Address not found." };
    saved = await prisma.address.update({
      where: { id },
      data: { ...data, isDefault: Boolean(isDefault) },
    });
  } else {
    // First address is default automatically.
    const count = await prisma.address.count({ where: { userId: user.id } });
    saved = await prisma.address.create({
      data: { ...data, isDefault: Boolean(isDefault) || count === 0, userId: user.id },
    });
  }

  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
  return { success: true, data: { id: saved.id } };
}

export async function deleteAddressAction(addressId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not signed in." };

  await prisma.address.deleteMany({ where: { id: addressId, userId: user.id } });
  revalidatePath("/account/addresses");
  return { success: true, data: undefined };
}

export async function setDefaultAddressAction(addressId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not signed in." };

  const owned = await prisma.address.findFirst({
    where: { id: addressId, userId: user.id },
    select: { id: true },
  });
  if (!owned) return { success: false, error: "Address not found." };

  await prisma.$transaction([
    prisma.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } }),
    prisma.address.update({ where: { id: addressId }, data: { isDefault: true } }),
  ]);

  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
  return { success: true, data: undefined };
}

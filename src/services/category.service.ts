import "server-only";

import { prisma } from "@/lib/prisma";

export interface NavCategory {
  id: string;
  name: string;
  slug: string;
  image: string | null;
}

/** Top-level active categories for the header nav and home grid. */
export async function getNavCategories(): Promise<NavCategory[]> {
  const categories = await prisma.category.findMany({
    where: { isActive: true, parentId: null },
    orderBy: { position: "asc" },
    select: { id: true, name: true, slug: true, image: true },
  });
  return categories;
}

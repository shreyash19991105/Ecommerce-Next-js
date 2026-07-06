import "server-only";

import { prisma } from "@/lib/prisma";

/** Confirmation-level details for the post-checkout success page. */
export async function getOrderConfirmation(userId: string, orderId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      placedAt: true,
      shippingAddress: true,
      payment: { select: { method: true, status: true } },
      items: { select: { id: true, name: true, quantity: true, total: true, image: true } },
    },
  });
  if (!order) return null;
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    total: order.total.toNumber(),
    placedAt: order.placedAt.toISOString(),
    shippingAddress: order.shippingAddress as Record<string, string>,
    payment: order.payment,
    items: order.items.map((i) => ({
      id: i.id,
      name: i.name,
      quantity: i.quantity,
      total: i.total.toNumber(),
      image: i.image,
    })),
  };
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Package } from "lucide-react";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ROUTES } from "@/lib/constants";
import { requireUser } from "@/lib/session";
import { getOrderConfirmation } from "@/services/order.service";
import { formatCurrency } from "@/utils/format";
import type { PageProps } from "@/types";

export const metadata: Metadata = { title: "Order confirmed" };

export default async function CheckoutSuccessPage({
  searchParams,
}: PageProps<Record<string, never>, { id?: string }>) {
  const user = await requireUser();
  const { id } = await searchParams;
  const order = id ? await getOrderConfirmation(user.id, id) : null;
  if (!order) notFound();

  const addr = order.shippingAddress;

  return (
    <Container className="max-w-2xl py-12">
      <div className="flex flex-col items-center text-center">
        <CheckCircle2 className="size-14 text-success" />
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Thank you for your order!</h1>
        <p className="mt-1 text-muted-foreground">
          Your order <strong className="text-foreground">{order.orderNumber}</strong> has been placed.
        </p>
      </div>

      <div className="mt-8 rounded-xl border">
        <div className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm text-muted-foreground">Payment</p>
            <p className="font-medium">
              {order.payment?.method === "COD" ? "Cash on delivery" : "Online payment"} ·{" "}
              {order.payment?.status}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-lg font-bold">{formatCurrency(order.total)}</p>
          </div>
        </div>
        <Separator />
        <div className="space-y-3 p-5">
          {order.items.map((i) => (
            <div key={i.id} className="flex justify-between text-sm">
              <span>
                {i.name} × {i.quantity}
              </span>
              <span>{formatCurrency(i.total)}</span>
            </div>
          ))}
        </div>
        <Separator />
        <div className="p-5 text-sm">
          <p className="text-muted-foreground">Shipping to</p>
          <p className="mt-1 font-medium">{addr.fullName}</p>
          <p className="text-muted-foreground">
            {addr.line1}
            {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} {addr.postalCode}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild>
          <Link href={ROUTES.order(order.id)}>
            <Package className="mr-2 size-4" /> View order
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={ROUTES.products}>Continue shopping</Link>
        </Button>
      </div>
    </Container>
  );
}

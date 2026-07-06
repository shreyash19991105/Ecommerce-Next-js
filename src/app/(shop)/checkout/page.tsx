import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { ROUTES } from "@/lib/constants";
import { requireUser } from "@/lib/session";
import { getUserAddresses } from "@/services/address.service";
import { CheckoutView } from "@/features/checkout/components/checkout-view";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser(ROUTES.checkout);
  const addresses = await getUserAddresses(user.id);

  return (
    <Container className="py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Checkout</h1>
      <CheckoutView addresses={addresses} />
    </Container>
  );
}

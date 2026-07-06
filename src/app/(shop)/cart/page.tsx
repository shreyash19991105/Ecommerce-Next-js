import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { CartView } from "@/features/cart/components/cart-view";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <Container className="py-8">
      <h1 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Your cart</h1>
      <CartView />
    </Container>
  );
}

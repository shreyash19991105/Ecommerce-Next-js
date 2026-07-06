"use client";

import { useQuery } from "@tanstack/react-query";
import { Loader2, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { getCartSummaryAction } from "@/actions/cart";
import { placeOrderAction } from "@/actions/checkout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { computeCartTotals } from "@/lib/cart";
import {
  PAYMENT_METHODS,
  ROUTES,
  SHIPPING_METHODS,
  type PaymentMethodId,
  type ShippingMethodId,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/utils/format";
import { useMounted } from "@/hooks/use-mounted";
import { AddressSelector } from "@/features/account/components/address-selector";
import { toMinimalLines, useCartStore } from "@/features/cart/store";
import type { AddressDTO } from "@/services/address.service";

function Section({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border p-5">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
        <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export function CheckoutView({ addresses }: { addresses: AddressDTO[] }) {
  const router = useRouter();
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clear);
  const [placing, startPlacing] = useTransition();

  const defaultAddressId = addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? null;
  const [shippingAddressId, setShippingAddressId] = useState<string | null>(defaultAddressId);
  const [sameBilling, setSameBilling] = useState(true);
  const [billingAddressId, setBillingAddressId] = useState<string | null>(defaultAddressId);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("COD");

  const minimalLines = toMinimalLines(items);

  const { data } = useQuery({
    queryKey: ["cart-summary", minimalLines, couponCode],
    queryFn: () => getCartSummaryAction(minimalLines, couponCode),
    enabled: mounted && items.length > 0,
  });

  const expressFee = SHIPPING_METHODS.find((m) => m.id === "express")!.fee;
  const totals = useMemo(() => {
    if (!data) return computeCartTotals(0);
    return computeCartTotals(
      data.totals.subtotal,
      data.totals.discount,
      shippingMethod === "express" ? expressFee : undefined,
    );
  }, [data, shippingMethod, expressFee]);

  if (mounted && items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Button asChild className="mt-4">
          <Link href={ROUTES.products}>Continue shopping</Link>
        </Button>
      </div>
    );
  }

  function placeOrder() {
    if (!shippingAddressId) {
      toast.error("Please select a shipping address.");
      return;
    }
    startPlacing(async () => {
      const result = await placeOrderAction({
        shippingAddressId,
        sameBilling,
        billingAddressId: sameBilling ? undefined : billingAddressId ?? undefined,
        shippingMethod,
        paymentMethod,
        couponCode: couponCode ?? null,
        lines: minimalLines,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }
      // Payment integration (Razorpay) is added in the next step; for now both
      // methods land on the confirmation page.
      clearCart();
      router.push(`${ROUTES.checkout}/success?order=${result.data.orderNumber}&id=${result.data.orderId}`);
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <Section step={1} title="Shipping address">
          <AddressSelector
            addresses={addresses}
            value={shippingAddressId}
            onChange={setShippingAddressId}
          />
        </Section>

        <Section step={2} title="Billing address">
          <label className="mb-3 flex items-center gap-2 text-sm">
            <Checkbox
              checked={sameBilling}
              onCheckedChange={(v) => setSameBilling(Boolean(v))}
            />
            Same as shipping address
          </label>
          {!sameBilling && (
            <AddressSelector
              addresses={addresses}
              value={billingAddressId}
              onChange={setBillingAddressId}
            />
          )}
        </Section>

        <Section step={3} title="Shipping method">
          <RadioGroup
            value={shippingMethod}
            onValueChange={(v) => setShippingMethod(v as ShippingMethodId)}
            className="gap-3"
          >
            {SHIPPING_METHODS.map((m) => (
              <Label
                key={m.id}
                htmlFor={`ship-${m.id}`}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-lg border p-4 font-normal",
                  shippingMethod === m.id && "border-primary ring-1 ring-primary",
                )}
              >
                <span className="flex items-center gap-3">
                  <RadioGroupItem id={`ship-${m.id}`} value={m.id} />
                  <span>
                    <span className="font-medium">{m.label}</span>
                    <span className="block text-xs text-muted-foreground">{m.description}</span>
                  </span>
                </span>
                <span className="text-sm">{m.fee === 0 ? "Free / standard" : formatCurrency(m.fee)}</span>
              </Label>
            ))}
          </RadioGroup>
        </Section>

        <Section step={4} title="Payment method">
          <RadioGroup
            value={paymentMethod}
            onValueChange={(v) => setPaymentMethod(v as PaymentMethodId)}
            className="gap-3"
          >
            {PAYMENT_METHODS.map((m) => (
              <Label
                key={m.id}
                htmlFor={`pay-${m.id}`}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg border p-4 font-normal",
                  paymentMethod === m.id && "border-primary ring-1 ring-primary",
                )}
              >
                <RadioGroupItem id={`pay-${m.id}`} value={m.id} />
                <span>
                  <span className="font-medium">{m.label}</span>
                  <span className="block text-xs text-muted-foreground">{m.description}</span>
                </span>
              </Label>
            ))}
          </RadioGroup>
        </Section>
      </div>

      {/* Order summary */}
      <div className="lg:sticky lg:top-20 lg:self-start">
        <div className="space-y-4 rounded-xl border p-5">
          <h2 className="text-lg font-semibold">Order summary</h2>

          <div className="max-h-64 space-y-3 overflow-y-auto">
            {(data?.items ?? []).map((i) => (
              <div key={i.id} className="flex gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded bg-muted">
                  {i.image && <Image src={i.image} alt={i.name} fill sizes="48px" className="object-cover" />}
                </div>
                <div className="flex-1 text-sm">
                  <p className="line-clamp-1 font-medium">{i.name}</p>
                  <p className="text-muted-foreground">
                    {i.variantName ? `${i.variantName} · ` : ""}Qty {i.quantity}
                  </p>
                </div>
                <span className="text-sm font-medium">{formatCurrency(i.lineTotal)}</span>
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount {couponCode ? `(${couponCode})` : ""}</span>
                <span>- {formatCurrency(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax (GST 18%)</span>
              <span>{formatCurrency(totals.tax)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>{totals.shipping === 0 ? "Free" : formatCurrency(totals.shipping)}</span>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-bold">{formatCurrency(totals.total)}</span>
          </div>

          <Button size="lg" className="w-full" onClick={placeOrder} disabled={placing || !shippingAddressId}>
            {placing ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <Lock className="mr-2 size-4" />
            )}
            Place order
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            By placing your order you agree to our Terms & Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

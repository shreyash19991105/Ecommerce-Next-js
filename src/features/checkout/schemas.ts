import { z } from "zod";

const lineSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().nullable(),
  quantity: z.number().int().min(1),
});

export const checkoutSchema = z
  .object({
    shippingAddressId: z.string().min(1, "Select a shipping address"),
    sameBilling: z.boolean(),
    billingAddressId: z.string().optional(),
    shippingMethod: z.enum(["standard", "express"]),
    paymentMethod: z.enum(["RAZORPAY", "COD"]),
    couponCode: z.string().nullable().optional(),
    lines: z.array(lineSchema).min(1, "Your cart is empty"),
  })
  .refine((d) => d.sameBilling || Boolean(d.billingAddressId), {
    message: "Select a billing address",
    path: ["billingAddressId"],
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;

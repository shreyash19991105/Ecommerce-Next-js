import { z } from "zod";

export const addressSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().trim().min(2, "Enter a name").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{7,15}$/, "Enter a valid phone number"),
  line1: z.string().trim().min(3, "Enter your address").max(120),
  line2: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Enter a city").max(60),
  state: z.string().trim().min(2, "Enter a state").max(60),
  postalCode: z.string().trim().regex(/^[0-9]{4,10}$/, "Enter a valid postal code"),
  country: z.string().trim().min(2).max(60),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;

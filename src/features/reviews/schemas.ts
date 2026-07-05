import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1, "Select a rating").max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  comment: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(1000, "Keep it under 1000 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

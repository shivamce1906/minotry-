import { z } from "zod";

export const createOfferSchema = z.object({
  body: z.object({
    label: z.string().trim().min(2).max(80),
    discountPercent: z.number().finite().min(1).max(100),
    productId: z
      .string()
      .trim()
      .regex(/^[a-f\d]{24}$/i, "Invalid product ID")
      .optional(),
  }),
});

export type CreateOfferInput = z.infer<typeof createOfferSchema>["body"];

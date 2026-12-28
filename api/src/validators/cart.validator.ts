import { z } from "zod";

export const addCartItemSchema = z.object({
  body: z.object({
    productId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid product ID"),
    quantity: z.number().int().min(1).max(999).default(1),
  }),
});

export const updateCartItemSchema = z.object({
  params: z.object({
    productId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid product ID"),
  }),
  body: z.object({ quantity: z.number().int().min(1).max(999) }),
});

export const cartItemParamSchema = z.object({
  params: z.object({
    productId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid product ID"),
  }),
});

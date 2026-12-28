import { z } from "zod";

const productFields = {
  sku: z.string().trim().min(2).max(64),
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  categorySlug: z.string().trim().min(2).max(80).toLowerCase(),
  price: z.number().finite().min(0),
  originalPrice: z.number().finite().min(0).optional(),
  rating: z.number().finite().min(0).max(5).default(0),
  reviewCount: z.number().int().min(0).default(0),
  stock: z.number().int().min(0),
  maxStock: z.number().int().min(0),
  badge: z.string().trim().max(40).optional(),
  tags: z.array(z.enum(["bestseller", "new", "top-rated", "flash"])).default([]),
  imageSrc: z.string().trim().url(),
  imagePublicIds: z.array(
    z.string().trim().min(1).max(255).startsWith("mintory/products/")
  ).default([]),
  gallery: z.array(z.string().trim().url()).default([]),
  description: z.string().trim().min(1).max(5000),
  highlights: z.array(z.string().trim().min(1).max(300)).default([]),
  specs: z.array(
    z.object({
      label: z.string().trim().min(1).max(80),
      value: z.string().trim().min(1).max(300),
    })
  ).default([]),
  autoOfferLabel: z.string().trim().max(80).optional(),
  autoOfferPercent: z.number().finite().min(0).max(100).optional(),
};

export const createProductSchema = z.object({
  body: z.object(productFields).refine(
    (product) => product.maxStock >= product.stock,
    { message: "Maximum stock cannot be lower than current stock", path: ["maxStock"] }
  ),
});

export const updateProductSchema = z.object({
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid product ID") }),
  body: z.object(productFields).partial().refine(
    (product) => Object.keys(product).length > 0,
    "At least one product field is required"
  ),
});

export const productIdParamSchema = z.object({
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid product ID") }),
});

export const productSkuParamSchema = z.object({
  params: z.object({ sku: z.string().trim().min(1).max(64) }),
});

export const productQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().max(120).optional(),
    category: z.string().trim().max(80).optional(),
    tag: z.enum(["bestseller", "new", "top-rated", "flash"]).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(100),
  }),
});

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(80),
    slug: z.string().trim().min(2).max(80).toLowerCase().regex(/^[a-z0-9-]+$/),
    description: z.string().trim().min(1).max(200),
    iconKey: z.enum(["laptop", "headphones", "cup", "package", "lamp", "shield"]),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid category ID") }),
  body: z.object({
    name: z.string().trim().min(2).max(80).optional(),
    slug: z.string().trim().min(2).max(80).toLowerCase().regex(/^[a-z0-9-]+$/).optional(),
    description: z.string().trim().min(1).max(200).optional(),
    iconKey: z.enum(["laptop", "headphones", "cup", "package", "lamp", "shield"]).optional(),
    isActive: z.boolean().optional(),
  }).refine((category) => Object.keys(category).length > 0, "At least one category field is required"),
});

export const uploadImageDeleteSchema = z.object({
  body: z.object({
    publicId: z
      .string()
      .trim()
      .max(255)
      .regex(/^mintory\/products\/[A-Za-z0-9/_-]+$/),
  }),
});

export type CreateProductInput = z.infer<typeof createProductSchema>["body"];
export type UpdateProductInput = z.infer<typeof updateProductSchema>["body"];
export type CreateCategoryInput = z.infer<typeof createCategorySchema>["body"];
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>["body"];

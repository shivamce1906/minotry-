import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ProductDTO, ProductTag } from "../types/product.types";

export interface IProduct extends Document {
  sku: string;
  name: string;
  category: string;
  categorySlug: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  maxStock: number;
  badge?: string;
  tags: ProductTag[];
  imageSrc: string;
  imagePublicIds: string[];
  gallery: string[];
  description: string;
  highlights: string[];
  specs: Array<{ label: string; value: string }>;
  autoOfferLabel?: string;
  autoOfferPercent?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    category: { type: String, required: true, trim: true },
    categorySlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    maxStock: { type: Number, required: true, min: 0 },
    badge: { type: String, trim: true, maxlength: 40 },
    tags: {
      type: [String],
      enum: ["bestseller", "new", "top-rated", "flash"],
      default: [],
    },
    imageSrc: { type: String, required: true, trim: true },
    imagePublicIds: { type: [String], default: [] },
    gallery: { type: [String], default: [] },
    description: { type: String, required: true, trim: true, maxlength: 5000 },
    highlights: { type: [String], default: [] },
    specs: {
      type: [{ label: { type: String, required: true }, value: { type: String, required: true } }],
      default: [],
    },
    autoOfferLabel: { type: String, trim: true, maxlength: 80 },
    autoOfferPercent: { type: Number, min: 0, max: 100 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

export function toProductDTO(product: IProduct): ProductDTO {
  return {
    id: product._id.toString(),
    sku: product.sku,
    name: product.name,
    category: product.category,
    categorySlug: product.categorySlug,
    price: product.price,
    ...(product.originalPrice !== undefined && { originalPrice: product.originalPrice }),
    rating: product.rating,
    reviewCount: product.reviewCount,
    stock: product.stock,
    maxStock: product.maxStock,
    ...(product.badge && { badge: product.badge }),
    tags: product.tags,
    imageSrc: product.imageSrc,
    imagePublicIds: product.imagePublicIds,
    gallery: product.gallery.length ? product.gallery : [product.imageSrc],
    description: product.description,
    highlights: product.highlights,
    specs: product.specs.map(({ label, value }) => ({ label, value })),
    createdAt: product.createdAt.toISOString(),
    ...(product.autoOfferLabel && { autoOfferLabel: product.autoOfferLabel }),
    ...(product.autoOfferPercent !== undefined && {
      autoOfferPercent: product.autoOfferPercent,
    }),
  };
}

export const ProductModel: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", productSchema);

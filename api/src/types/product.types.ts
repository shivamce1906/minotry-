export type ProductTag = "bestseller" | "new" | "top-rated" | "flash";

export interface ProductDTO {
  id: string;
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
  createdAt: string;
  autoOfferLabel?: string;
  autoOfferPercent?: number;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  itemCount: number;
  description: string;
  iconKey: string;
}

export interface CartItemDTO {
  product: ProductDTO;
  quantity: number;
  unitPrice: number;
  originalUnitPrice: number;
  appliedOfferLabel?: string;
  appliedDiscountPercent?: number;
}

export interface CartDTO {
  items: CartItemDTO[];
  updatedAt: string | null;
}

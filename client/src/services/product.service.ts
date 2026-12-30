import { API_ENDPOINTS } from "@/constants";
import type { CategoryItem, Product } from "@/types/storefront.types";
import { apiRequest } from "./apiClient";

export interface CategoryPayload {
  name: string;
  slug: string;
  description: string;
  iconKey: CategoryItem["iconKey"];
}

export interface ProductListFilters {
  search?: string;
  category?: string;
  tag?: "bestseller" | "new" | "top-rated" | "flash";
  page?: number;
  limit?: number;
}

export type CreateProductDetails = Omit<
  Product,
  "id" | "createdAt" | "imageSrc" | "imagePublicIds" | "gallery"
>;

function toQueryString(filters: ProductListFilters = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export const productService = {
  async list(filters?: ProductListFilters): Promise<Product[]> {
    const response = await apiRequest<{ products: Product[] }>(
      `${API_ENDPOINTS.PRODUCTS.LIST}${toQueryString(filters)}`,
      { method: "GET", skipAuth: true }
    );
    return response.data.products;
  },

  async getBySku(sku: string): Promise<Product> {
    const response = await apiRequest<{ product: Product }>(
      API_ENDPOINTS.PRODUCTS.BY_SKU(sku),
      { method: "GET", skipAuth: true }
    );
    return response.data.product;
  },

  async categories(): Promise<CategoryItem[]> {
    const response = await apiRequest<{ categories: CategoryItem[] }>(
      API_ENDPOINTS.PRODUCTS.CATEGORIES,
      { method: "GET", skipAuth: true }
    );
    return response.data.categories;
  },

  async createCategory(payload: CategoryPayload) {
    const response = await apiRequest<{ category: CategoryItem }>(
      API_ENDPOINTS.PRODUCTS.CATEGORIES,
      { method: "POST", body: JSON.stringify(payload) }
    );
    return response.data.category;
  },

  async updateCategory(id: string, payload: Partial<CategoryPayload> & { isActive?: boolean }) {
    const response = await apiRequest<{ category: CategoryItem }>(
      API_ENDPOINTS.PRODUCTS.CATEGORY(id),
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return response.data.category;
  },

  async create(payload: Omit<Product, "id" | "createdAt">) {
    const response = await apiRequest<{ product: Product }>(
      API_ENDPOINTS.PRODUCTS.CREATE,
      { method: "POST", body: JSON.stringify(payload) }
    );
    return response.data.product;
  },

  async update(id: string, payload: Partial<Product>) {
    const response = await apiRequest<{ product: Product }>(
      API_ENDPOINTS.PRODUCTS.UPDATE(id),
      { method: "PATCH", body: JSON.stringify(payload) }
    );
    return response.data.product;
  },

  async archive(id: string) {
    await apiRequest<null>(API_ENDPOINTS.PRODUCTS.DELETE(id), { method: "DELETE" });
  },

  async uploadImage(file: File): Promise<{ url: string; publicId: string }> {
    const body = new FormData();
    body.append("image", file);
    const response = await apiRequest<{ url: string; publicId: string }>(
      API_ENDPOINTS.PRODUCTS.UPLOAD_IMAGE,
      { method: "POST", body }
    );
    return response.data;
  },

  async deleteImage(publicId: string) {
    await apiRequest<null>(API_ENDPOINTS.PRODUCTS.DELETE_IMAGE, {
      method: "POST",
      body: JSON.stringify({ publicId }),
    });
  },
};

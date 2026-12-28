import { API_ENDPOINTS } from "@/constants";
import type { CartItem } from "@/types/storefront.types";
import { apiRequest } from "./apiClient";

export interface CartResponse {
  items: CartItem[];
  updatedAt: string | null;
}

export const cartService = {
  async get() {
    const response = await apiRequest<{ cart: CartResponse }>(
      API_ENDPOINTS.CART.BASE,
      { method: "GET" }
    );
    return response.data.cart;
  },

  async add(productId: string, quantity: number) {
    const response = await apiRequest<{ cart: CartResponse }>(
      API_ENDPOINTS.CART.BASE,
      { method: "POST", body: JSON.stringify({ productId, quantity }) }
    );
    return response.data.cart;
  },

  async setQuantity(productId: string, quantity: number) {
    const response = await apiRequest<{ cart: CartResponse }>(
      API_ENDPOINTS.CART.ITEM(productId),
      { method: "PATCH", body: JSON.stringify({ quantity }) }
    );
    return response.data.cart;
  },

  async remove(productId: string) {
    const response = await apiRequest<{ cart: CartResponse }>(
      API_ENDPOINTS.CART.ITEM(productId),
      { method: "DELETE" }
    );
    return response.data.cart;
  },

  async clear() {
    const response = await apiRequest<{ cart: CartResponse }>(
      API_ENDPOINTS.CART.BASE,
      { method: "DELETE" }
    );
    return response.data.cart;
  },
};

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1",
  TIMEOUT_MS: 15_000,
} as const;

export const API_ENDPOINTS = {
  HEALTH: "/health",
  AUTH: {
    REGISTER: "/auth/register",
    LOGIN: "/auth/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    LOGOUT_ALL: "/auth/logout-all",
    ME: "/auth/me",
  },
  SESSIONS: {
    LIST: "/sessions",
    REVOKE: (id: string) => `/sessions/${id}`,
  },
  USERS: {
    LIST: "/users",
    UPDATE_PROFILE: "/users/me",
    CHANGE_PASSWORD: "/users/me/password",
    WISHLIST: "/users/me/wishlist",
    WISHLIST_ITEM: (productId: string) =>
      `/users/me/wishlist/${encodeURIComponent(productId)}`,
    UPDATE_ROLE: (id: string) => `/users/${id}/role`,
  },
  PRODUCTS: {
    LIST: "/products",
    BY_SKU: (sku: string) => `/products/${encodeURIComponent(sku)}`,
    CATEGORIES: "/products/categories",
    CATEGORY: (id: string) => `/products/categories/${encodeURIComponent(id)}`,
    CREATE: "/products",
    UPDATE: (id: string) => `/products/${encodeURIComponent(id)}`,
    DELETE: (id: string) => `/products/${encodeURIComponent(id)}`,
    UPLOAD_IMAGE: "/products/images",
    DELETE_IMAGE: "/products/images/delete",
  },
  CART: {
    BASE: "/cart",
    ITEM: (productId: string) => `/cart/${encodeURIComponent(productId)}`,
  },
  ADMIN: {
    DASHBOARD: "/admin/dashboard",
    OFFERS: "/admin/offers",
  },
} as const;

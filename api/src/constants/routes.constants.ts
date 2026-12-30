export const API_ROUTES = {
  PREFIX: "/api/v1",
  HEALTH: "/health",
  AUTH: {
    BASE: "/auth",
    REGISTER: "/register",
    LOGIN: "/login",
    REFRESH: "/refresh",
    LOGOUT: "/logout",
    LOGOUT_ALL: "/logout-all",
    ME: "/me",
  },
  SESSIONS: {
    BASE: "/sessions",
    BY_ID: "/:id",
  },
  USERS: {
    BASE: "/users",
    ME: "/me",
    PASSWORD: "/me/password",
    WISHLIST: "/me/wishlist",
    WISHLIST_ITEM: "/me/wishlist/:productId",
    ROLE: "/:id/role",
  },
  PRODUCTS: {
    BASE: "/products",
    CATEGORIES: "/categories",
    CATEGORY_BY_ID: "/categories/:id",
    BY_SKU: "/:sku",
    BY_ID: "/:id",
    IMAGES: "/images",
    IMAGE_DELETE: "/images/delete",
  },
  CART: {
    BASE: "/cart",
    ITEM: "/:productId",
  },
  ADMIN: {
    BASE: "/admin",
    DASHBOARD: "/dashboard",
    OFFERS: "/offers",
  },
} as const;

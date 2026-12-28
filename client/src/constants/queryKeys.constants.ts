export const QUERY_KEYS = {
  AUTH: {
    ALL: ["auth"] as const,
    ME: () => [...QUERY_KEYS.AUTH.ALL, "me"] as const,
  },
  SESSIONS: {
    ALL: ["sessions"] as const,
    LIST: () => [...QUERY_KEYS.SESSIONS.ALL, "list"] as const,
  },
  USERS: {
    ALL: ["users"] as const,
    LIST: () => [...QUERY_KEYS.USERS.ALL, "list"] as const,
    WISHLIST: () => [...QUERY_KEYS.USERS.ALL, "wishlist"] as const,
  },
  CART: {
    ALL: ["cart"] as const,
    CURRENT: () => [...QUERY_KEYS.CART.ALL, "current"] as const,
  },
  ADMIN: {
    ALL: ["admin"] as const,
    DASHBOARD: () => [...QUERY_KEYS.ADMIN.ALL, "dashboard"] as const,
  },
  STOREFRONT: {
    ALL: ["storefront"] as const,
    OFFERS: () => [...QUERY_KEYS.STOREFRONT.ALL, "offers"] as const,
    CATEGORIES: () => [...QUERY_KEYS.STOREFRONT.ALL, "categories"] as const,
    PRODUCTS: () => [...QUERY_KEYS.STOREFRONT.ALL, "products"] as const,
    PRODUCT: (sku: string) => [...QUERY_KEYS.STOREFRONT.ALL, "product", sku] as const,
  },
} as const;

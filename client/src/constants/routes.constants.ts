export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  DASHBOARD: "/dashboard",
  SESSIONS: "/sessions",
  SETTINGS: "/settings",
  ADMIN_USERS: "/admin/users",
  ADMIN_OFFERS: "/admin/offers",
  ADMIN_ADD_PRODUCT: "/admin/products/new",
} as const;

export const AUTH_ROUTES: readonly string[] = [
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
];

export const PROTECTED_ROUTES: readonly string[] = [
  ROUTES.DASHBOARD,
  ROUTES.SESSIONS,
  ROUTES.SETTINGS,
  ROUTES.ADMIN_USERS,
  ROUTES.ADMIN_OFFERS,
  ROUTES.ADMIN_ADD_PRODUCT,
];

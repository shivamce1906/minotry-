import { Router } from "express";
import { API_ROUTES, HTTP_STATUS, MESSAGES } from "../constants";
import { sendSuccess } from "../utils/apiResponse";
import { authRoutes } from "./auth.routes";
import { sessionRoutes } from "./session.routes";
import { userRoutes } from "./user.routes";
import { productRoutes } from "./product.routes";
import { cartRoutes } from "./cart.routes";
import { adminRoutes } from "./admin.routes";

const router = Router();

router.get(API_ROUTES.HEALTH, (_req, res) => {
  sendSuccess(
    res,
    MESSAGES.HEALTH_OK,
    { status: "ok", timestamp: new Date().toISOString() },
    HTTP_STATUS.OK
  );
});

router.use(API_ROUTES.AUTH.BASE, authRoutes);
router.use(API_ROUTES.SESSIONS.BASE, sessionRoutes);
router.use(API_ROUTES.USERS.BASE, userRoutes);
router.use(API_ROUTES.PRODUCTS.BASE, productRoutes);
router.use(API_ROUTES.CART.BASE, cartRoutes);
router.use(API_ROUTES.ADMIN.BASE, adminRoutes);

export const apiRouter = router;

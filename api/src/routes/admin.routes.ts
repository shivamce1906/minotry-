import { Router } from "express";
import { API_ROUTES, ROLES } from "../constants";
import { adminController } from "../controllers/admin.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import { requireRole } from "../middlewares/authorize.middleware";

const router = Router();
router.use(authenticate, requireRole(ROLES.ADMIN));
router.get(API_ROUTES.ADMIN.DASHBOARD, adminController.dashboard);

export const adminRoutes = router;

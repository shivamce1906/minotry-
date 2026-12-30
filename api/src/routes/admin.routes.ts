import { Router } from "express";
import { API_ROUTES, ROLES } from "../constants";
import { adminController } from "../controllers/admin.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import { requireRole } from "../middlewares/authorize.middleware";
import { validate } from "../middlewares/validate.middleware";
import { createOfferSchema } from "../validators/admin.validator";

const router = Router();
router.use(authenticate, requireRole(ROLES.ADMIN));
router.get(API_ROUTES.ADMIN.DASHBOARD, adminController.dashboard);
router.post(
  API_ROUTES.ADMIN.OFFERS,
  validate(createOfferSchema),
  adminController.createOffer
);

export const adminRoutes = router;

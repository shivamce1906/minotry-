import { Router } from "express";
import { API_ROUTES } from "../constants";
import { cartController } from "../controllers/cart.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  addCartItemSchema,
  cartItemParamSchema,
  updateCartItemSchema,
} from "../validators/cart.validator";

const router = Router();
router.use(authenticate);
router.get("/", cartController.get);
router.post("/", validate(addCartItemSchema), cartController.add);
router.delete("/", cartController.clear);
router.patch(API_ROUTES.CART.ITEM, validate(updateCartItemSchema), cartController.update);
router.delete(API_ROUTES.CART.ITEM, validate(cartItemParamSchema), cartController.remove);

export const cartRoutes = router;

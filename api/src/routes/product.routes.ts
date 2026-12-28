import { Router } from "express";
import { API_ROUTES, ROLES } from "../constants";
import { productController } from "../controllers/product.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import { requireRole } from "../middlewares/authorize.middleware";
import { uploadProductImage } from "../middlewares/uploadImage.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createCategorySchema,
  createProductSchema,
  productIdParamSchema,
  productQuerySchema,
  productSkuParamSchema,
  updateCategorySchema,
  updateProductSchema,
  uploadImageDeleteSchema,
} from "../validators/product.validator";

const router = Router();

router.get(API_ROUTES.PRODUCTS.CATEGORIES, productController.listCategories);
router.post(
  API_ROUTES.PRODUCTS.CATEGORIES,
  authenticate,
  requireRole(ROLES.ADMIN),
  validate(createCategorySchema),
  productController.createCategory
);
router.patch(
  API_ROUTES.PRODUCTS.CATEGORY_BY_ID,
  authenticate,
  requireRole(ROLES.ADMIN),
  validate(updateCategorySchema),
  productController.updateCategory
);

router.post(
  API_ROUTES.PRODUCTS.IMAGES,
  authenticate,
  requireRole(ROLES.ADMIN),
  uploadProductImage,
  productController.uploadImage
);
router.post(
  API_ROUTES.PRODUCTS.IMAGE_DELETE,
  authenticate,
  requireRole(ROLES.ADMIN),
  validate(uploadImageDeleteSchema),
  productController.deleteImage
);

router.get("/", validate(productQuerySchema), productController.list);
router.post(
  "/",
  authenticate,
  requireRole(ROLES.ADMIN),
  validate(createProductSchema),
  productController.create
);
router.get(API_ROUTES.PRODUCTS.BY_SKU, validate(productSkuParamSchema), productController.getBySku);
router.patch(
  API_ROUTES.PRODUCTS.BY_ID,
  authenticate,
  requireRole(ROLES.ADMIN),
  validate(updateProductSchema),
  productController.update
);
router.delete(
  API_ROUTES.PRODUCTS.BY_ID,
  authenticate,
  requireRole(ROLES.ADMIN),
  validate(productIdParamSchema),
  productController.archive
);

export const productRoutes = router;

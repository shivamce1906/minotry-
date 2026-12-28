import type { Request, Response } from "express";
import { ERROR_CODES, HTTP_STATUS, MESSAGES } from "../constants";
import { imageService } from "../services/image.service";
import { productService } from "../services/product.service";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/AppError";
import { sendSuccess } from "../utils/apiResponse";
import {
  productQuerySchema,
  type CreateCategoryInput,
  type CreateProductInput,
  type UpdateCategoryInput,
  type UpdateProductInput,
} from "../validators/product.validator";

export const productController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { search, category, tag, page, limit } = productQuerySchema.parse({
      query: req.query,
    }).query;
    const result = await productService.listProducts({ search, category, tag, page, limit });
    sendSuccess(
      res,
      MESSAGES.PRODUCTS_FETCHED,
      { products: result.products },
      HTTP_STATUS.OK,
      { page, limit, total: result.total, pages: Math.ceil(result.total / limit) }
    );
  }),

  getBySku: asyncHandler(async (req: Request, res: Response) => {
    const product = await productService.getProductBySku(String(req.params.sku));
    sendSuccess(res, MESSAGES.PRODUCT_FETCHED, { product }, HTTP_STATUS.OK);
  }),

  create: asyncHandler(async (req: Request, res: Response) => {
    const product = await productService.createProduct(req.body as CreateProductInput);
    sendSuccess(res, MESSAGES.PRODUCT_CREATED, { product }, HTTP_STATUS.CREATED);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const product = await productService.updateProduct(
      String(req.params.id),
      req.body as UpdateProductInput
    );
    sendSuccess(res, MESSAGES.PRODUCT_UPDATED, { product }, HTTP_STATUS.OK);
  }),

  archive: asyncHandler(async (req: Request, res: Response) => {
    await productService.archiveProduct(String(req.params.id));
    sendSuccess(res, MESSAGES.PRODUCT_DELETED, null, HTTP_STATUS.OK);
  }),

  listCategories: asyncHandler(async (_req: Request, res: Response) => {
    const categories = await productService.listCategories();
    sendSuccess(res, MESSAGES.CATEGORIES_FETCHED, { categories }, HTTP_STATUS.OK);
  }),

  createCategory: asyncHandler(async (req: Request, res: Response) => {
    const category = await productService.createCategory(req.body as CreateCategoryInput);
    sendSuccess(res, MESSAGES.CATEGORY_CREATED, { category }, HTTP_STATUS.CREATED);
  }),

  updateCategory: asyncHandler(async (req: Request, res: Response) => {
    const category = await productService.updateCategory(
      String(req.params.id),
      req.body as UpdateCategoryInput
    );
    sendSuccess(res, MESSAGES.CATEGORY_UPDATED, { category }, HTTP_STATUS.OK);
  }),

  uploadImage: asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError(
        MESSAGES.INVALID_IMAGE,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.INVALID_IMAGE
      );
    }
    const image = await imageService.uploadProductImage(req.file.buffer);
    sendSuccess(res, MESSAGES.IMAGE_UPLOADED, image, HTTP_STATUS.CREATED);
  }),

  deleteImage: asyncHandler(async (req: Request, res: Response) => {
    await imageService.deleteProductImage(req.body.publicId as string);
    sendSuccess(res, MESSAGES.IMAGE_DELETED, null, HTTP_STATUS.OK);
  }),
};

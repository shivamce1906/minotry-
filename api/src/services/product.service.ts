import { CategoryModel, type ICategory } from "../models/category.model";
import { ProductModel, toProductDTO } from "../models/product.model";
import type { CategoryDTO, ProductDTO } from "../types/product.types";
import { ERROR_CODES, HTTP_STATUS, MESSAGES } from "../constants";
import { AppError } from "../utils/AppError";
import type {
  CreateCategoryInput,
  CreateProductInput,
  UpdateCategoryInput,
  UpdateProductInput,
} from "../validators/product.validator";

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

function toCategoryDTO(category: ICategory, itemCount: number): CategoryDTO {
  return {
    id: category._id.toString(),
    name: category.name,
    slug: category.slug,
    itemCount,
    description: category.description,
    iconKey: category.iconKey,
  };
}

function notFound(message: string, code: typeof ERROR_CODES.PRODUCT_NOT_FOUND | typeof ERROR_CODES.CATEGORY_NOT_FOUND) {
  return new AppError(message, HTTP_STATUS.NOT_FOUND, code);
}

async function resolveCategory(input: { category?: string; categorySlug?: string }) {
  const category = await CategoryModel.findOne({
    isActive: true,
    ...(input.categorySlug
      ? { slug: input.categorySlug.toLowerCase() }
      : { name: input.category }),
  });
  if (!category) {
    throw notFound(MESSAGES.CATEGORY_NOT_FOUND, ERROR_CODES.CATEGORY_NOT_FOUND);
  }
  return { category: category.name, categorySlug: category.slug };
}

export const productService = {
  async listProducts(filters: {
    search?: string;
    category?: string;
    tag?: string;
    page: number;
    limit: number;
  }): Promise<{ products: ProductDTO[]; total: number }> {
    const filter: Record<string, unknown> = { isActive: true };
    if (filters.search) {
      const escaped = filters.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { sku: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } },
      ];
    }
    if (filters.category) filter.categorySlug = filters.category.toLowerCase();
    if (filters.tag) filter.tags = filters.tag;

    const [products, total] = await Promise.all([
      ProductModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((filters.page - 1) * filters.limit)
        .limit(filters.limit),
      ProductModel.countDocuments(filter),
    ]);

    return { products: products.map(toProductDTO), total };
  },

  async getProductBySku(sku: string): Promise<ProductDTO> {
    const product = await ProductModel.findOne({
      sku: sku.trim().toUpperCase(),
      isActive: true,
    });
    if (!product) throw notFound(MESSAGES.PRODUCT_NOT_FOUND, ERROR_CODES.PRODUCT_NOT_FOUND);
    return toProductDTO(product);
  },

  async createProduct(input: CreateProductInput): Promise<ProductDTO> {
    const category = await resolveCategory(input);
    try {
      const product = await ProductModel.create({ ...input, ...category });
      return toProductDTO(product);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppError(
          MESSAGES.PRODUCT_SKU_EXISTS,
          HTTP_STATUS.CONFLICT,
          ERROR_CODES.PRODUCT_SKU_EXISTS
        );
      }
      throw error;
    }
  },

  async updateProduct(id: string, input: UpdateProductInput): Promise<ProductDTO> {
    try {
      const category =
        input.category !== undefined || input.categorySlug !== undefined
          ? await resolveCategory(input)
          : {};
      if (input.stock !== undefined || input.maxStock !== undefined) {
        const current = await ProductModel.findOne({ _id: id, isActive: true });
        if (!current) {
          throw notFound(MESSAGES.PRODUCT_NOT_FOUND, ERROR_CODES.PRODUCT_NOT_FOUND);
        }
        const stock = input.stock ?? current.stock;
        const maxStock = input.maxStock ?? current.maxStock;
        if (maxStock < stock) {
          throw new AppError(
            "Maximum stock cannot be lower than current stock.",
            HTTP_STATUS.BAD_REQUEST,
            ERROR_CODES.VALIDATION_ERROR
          );
        }
      }
      const product = await ProductModel.findOneAndUpdate(
        { _id: id, isActive: true },
        { ...input, ...category },
        { new: true, runValidators: true }
      );
      if (!product) throw notFound(MESSAGES.PRODUCT_NOT_FOUND, ERROR_CODES.PRODUCT_NOT_FOUND);
      return toProductDTO(product);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppError(
          MESSAGES.PRODUCT_SKU_EXISTS,
          HTTP_STATUS.CONFLICT,
          ERROR_CODES.PRODUCT_SKU_EXISTS
        );
      }
      throw error;
    }
  },

  async archiveProduct(id: string): Promise<void> {
    const product = await ProductModel.findOneAndUpdate(
      { _id: id, isActive: true },
      { isActive: false },
      { new: true }
    );
    if (!product) throw notFound(MESSAGES.PRODUCT_NOT_FOUND, ERROR_CODES.PRODUCT_NOT_FOUND);
  },

  async listCategories(): Promise<CategoryDTO[]> {
    const [categories, counts] = await Promise.all([
      CategoryModel.find({ isActive: true }).sort({ name: 1 }),
      ProductModel.aggregate<{ _id: string; count: number }>([
        { $match: { isActive: true } },
        { $group: { _id: "$categorySlug", count: { $sum: 1 } } },
      ]),
    ]);
    const countBySlug = new Map(counts.map((entry) => [entry._id, entry.count]));
    return categories.map((category) =>
      toCategoryDTO(category, countBySlug.get(category.slug) ?? 0)
    );
  },

  async createCategory(input: CreateCategoryInput): Promise<CategoryDTO> {
    try {
      const category = await CategoryModel.create(input);
      return toCategoryDTO(category, 0);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppError(
          MESSAGES.CATEGORY_SLUG_EXISTS,
          HTTP_STATUS.CONFLICT,
          ERROR_CODES.CATEGORY_SLUG_EXISTS
        );
      }
      throw error;
    }
  },

  async updateCategory(id: string, input: UpdateCategoryInput): Promise<CategoryDTO> {
    try {
      const previousCategory = await CategoryModel.findById(id);
      if (!previousCategory) {
        throw notFound(MESSAGES.CATEGORY_NOT_FOUND, ERROR_CODES.CATEGORY_NOT_FOUND);
      }
      const category = await CategoryModel.findByIdAndUpdate(
        id,
        input,
        { new: true, runValidators: true }
      );
      if (!category) throw notFound(MESSAGES.CATEGORY_NOT_FOUND, ERROR_CODES.CATEGORY_NOT_FOUND);
      if (category.slug !== previousCategory.slug || category.name !== previousCategory.name) {
        await ProductModel.updateMany(
          { categorySlug: previousCategory.slug },
          { $set: { category: category.name, categorySlug: category.slug } }
        );
      }
      const itemCount = await ProductModel.countDocuments({
        categorySlug: category.slug,
        isActive: true,
      });
      return toCategoryDTO(category, itemCount);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppError(
          MESSAGES.CATEGORY_SLUG_EXISTS,
          HTTP_STATUS.CONFLICT,
          ERROR_CODES.CATEGORY_SLUG_EXISTS
        );
      }
      throw error;
    }
  },
};

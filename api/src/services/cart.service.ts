import mongoose from "mongoose";
import { CartModel } from "../models/cart.model";
import { ProductModel, toProductDTO } from "../models/product.model";
import type { CartDTO, CartItemDTO } from "../types/product.types";
import { ERROR_CODES, HTTP_STATUS, MESSAGES } from "../constants";
import { AppError } from "../utils/AppError";

function cartError(
  message: string,
  code: typeof ERROR_CODES.CART_PRODUCT_UNAVAILABLE | typeof ERROR_CODES.INSUFFICIENT_STOCK,
  statusCode: number = HTTP_STATUS.BAD_REQUEST
) {
  return new AppError(message, statusCode, code);
}

async function findAvailableProduct(productId: string) {
  const product = await ProductModel.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw cartError(
      MESSAGES.CART_PRODUCT_UNAVAILABLE,
      ERROR_CODES.CART_PRODUCT_UNAVAILABLE,
      HTTP_STATUS.NOT_FOUND
    );
  }
  return product;
}

async function getOrCreateCart(userId: string) {
  let cart = await CartModel.findOne({ userId });
  if (!cart) {
    cart = await CartModel.create({ userId, items: [] });
  }
  return cart;
}

async function toCartDTO(userId: string): Promise<CartDTO> {
  const cart = await CartModel.findOne({ userId });
  if (!cart) return { items: [], updatedAt: null };
  const products = await ProductModel.find({
    _id: { $in: cart.items.map((item) => item.productId) },
    isActive: true,
  });
  const productById = new Map(products.map((product) => [product._id.toString(), product]));
  const items: CartItemDTO[] = cart.items.flatMap((item) => {
    const product = productById.get(item.productId.toString());
    if (!product) return [];
    const unitPrice =
      product.autoOfferPercent && product.autoOfferPercent > 0
        ? Math.round(product.price * (1 - product.autoOfferPercent / 100))
        : product.price;
    const originalUnitPrice =
      product.originalPrice !== undefined && product.originalPrice > unitPrice
        ? product.originalPrice
        : product.price;
    return [{
      product: toProductDTO(product),
      quantity: item.quantity,
      unitPrice,
      originalUnitPrice,
      ...(unitPrice < product.price && {
        appliedOfferLabel: product.autoOfferLabel ?? `${product.autoOfferPercent}% Offer Applied`,
        appliedDiscountPercent: product.autoOfferPercent,
      }),
    }];
  });
  return { items, updatedAt: cart.updatedAt.toISOString() };
}

export const cartService = {
  async getCart(userId: string): Promise<CartDTO> {
    return toCartDTO(userId);
  },

  async addItem(userId: string, productId: string, quantity: number): Promise<CartDTO> {
    const product = await findAvailableProduct(productId);
    const cart = await getOrCreateCart(userId);
    const existing = cart.items.find((item) => item.productId.toString() === productId);
    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (nextQuantity > product.stock) {
      throw cartError(MESSAGES.INSUFFICIENT_STOCK, ERROR_CODES.INSUFFICIENT_STOCK);
    }
    if (existing) existing.quantity = nextQuantity;
    else cart.items.push({ productId: new mongoose.Types.ObjectId(productId), quantity });
    await cart.save();
    return toCartDTO(userId);
  },

  async setQuantity(userId: string, productId: string, quantity: number): Promise<CartDTO> {
    const product = await findAvailableProduct(productId);
    if (quantity > product.stock) {
      throw cartError(MESSAGES.INSUFFICIENT_STOCK, ERROR_CODES.INSUFFICIENT_STOCK);
    }
    const cart = await CartModel.findOne({ userId });
    const item = cart?.items.find((entry) => entry.productId.toString() === productId);
    if (!cart || !item) {
      throw cartError(
        MESSAGES.CART_PRODUCT_UNAVAILABLE,
        ERROR_CODES.CART_PRODUCT_UNAVAILABLE,
        HTTP_STATUS.NOT_FOUND
      );
    }
    item.quantity = quantity;
    await cart.save();
    return toCartDTO(userId);
  },

  async removeItem(userId: string, productId: string): Promise<CartDTO> {
    const cart = await CartModel.findOne({ userId });
    if (cart) {
      cart.items = cart.items.filter((item) => item.productId.toString() !== productId);
      await cart.save();
    }
    return toCartDTO(userId);
  },

  async clearCart(userId: string): Promise<CartDTO> {
    await CartModel.findOneAndUpdate({ userId }, { items: [] });
    return toCartDTO(userId);
  },
};

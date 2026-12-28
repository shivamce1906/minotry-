import { ProductModel } from "../models/product.model";
import { UserModel } from "../models/user.model";
import { ERROR_CODES, HTTP_STATUS, MESSAGES } from "../constants";
import { AppError } from "../utils/AppError";
import type { CreateOfferInput } from "../validators/admin.validator";

export const adminService = {
  async getDashboardSummary() {
    const [productCount, lowStockCount, outOfStockCount, userCount, inventory] =
      await Promise.all([
        ProductModel.countDocuments({ isActive: true }),
        ProductModel.countDocuments({ isActive: true, stock: { $gt: 0, $lte: 5 } }),
        ProductModel.countDocuments({ isActive: true, stock: 0 }),
        UserModel.countDocuments({ isActive: true }),
        ProductModel.aggregate<{ totalUnits: number; inventoryValue: number }>([
          { $match: { isActive: true } },
          {
            $group: {
              _id: null,
              totalUnits: { $sum: "$stock" },
              inventoryValue: { $sum: { $multiply: ["$price", "$stock"] } },
            },
          },
        ]),
      ]);

    return {
      productCount,
      lowStockCount,
      outOfStockCount,
      userCount,
      totalUnits: inventory[0]?.totalUnits ?? 0,
      inventoryValue: inventory[0]?.inventoryValue ?? 0,
    };
  },

  async createOffer(input: CreateOfferInput) {
    const offer = {
      autoOfferLabel: input.label,
      autoOfferPercent: input.discountPercent,
    };

    if (input.productId) {
      const product = await ProductModel.findOneAndUpdate(
        { _id: input.productId, isActive: true },
        { $set: offer },
        { new: true, runValidators: true }
      );
      if (!product) {
        throw new AppError(
          MESSAGES.PRODUCT_NOT_FOUND,
          HTTP_STATUS.NOT_FOUND,
          ERROR_CODES.PRODUCT_NOT_FOUND
        );
      }
      return {
        scope: "product" as const,
        productId: product._id.toString(),
        label: input.label,
        discountPercent: input.discountPercent,
        updatedCount: 1,
      };
    }

    const result = await ProductModel.updateMany(
      { isActive: true },
      { $set: offer },
      { runValidators: true }
    );

    return {
      scope: "all" as const,
      label: input.label,
      discountPercent: input.discountPercent,
      updatedCount: result.modifiedCount,
    };
  },
};

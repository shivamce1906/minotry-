import { ProductModel } from "../models/product.model";
import { UserModel } from "../models/user.model";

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
};

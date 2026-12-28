import { API_ENDPOINTS } from "@/constants";
import { apiRequest } from "./apiClient";

export interface AdminDashboardSummary {
  productCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  userCount: number;
  totalUnits: number;
  inventoryValue: number;
}

export const adminService = {
  async getDashboardSummary() {
    const response = await apiRequest<{ summary: AdminDashboardSummary }>(
      API_ENDPOINTS.ADMIN.DASHBOARD,
      { method: "GET" }
    );
    return response.data.summary;
  },
};

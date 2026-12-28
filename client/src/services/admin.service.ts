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

export interface CreateOfferPayload {
  label: string;
  discountPercent: number;
  productId?: string;
}

export interface CreatedOffer {
  scope: "all" | "product";
  productId?: string;
  label: string;
  discountPercent: number;
  updatedCount: number;
}

export const adminService = {
  async getDashboardSummary() {
    const response = await apiRequest<{ summary: AdminDashboardSummary }>(
      API_ENDPOINTS.ADMIN.DASHBOARD,
      { method: "GET" }
    );
    return response.data.summary;
  },

  async createOffer(payload: CreateOfferPayload) {
    const response = await apiRequest<{ offer: CreatedOffer }>(
      API_ENDPOINTS.ADMIN.OFFERS,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    return response.data.offer;
  },
};

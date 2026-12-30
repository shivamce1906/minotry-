import type { Request, Response } from "express";
import { HTTP_STATUS, MESSAGES } from "../constants";
import { adminService } from "../services/admin.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/apiResponse";
import type { CreateOfferInput } from "../validators/admin.validator";

export const adminController = {
  dashboard: asyncHandler(async (_req: Request, res: Response) => {
    const summary = await adminService.getDashboardSummary();
    sendSuccess(res, MESSAGES.DASHBOARD_FETCHED, { summary }, HTTP_STATUS.OK);
  }),

  createOffer: asyncHandler(async (req: Request, res: Response) => {
    const offer = await adminService.createOffer(req.body as CreateOfferInput);
    sendSuccess(res, MESSAGES.OFFER_CREATED, { offer }, HTTP_STATUS.OK);
  }),
};

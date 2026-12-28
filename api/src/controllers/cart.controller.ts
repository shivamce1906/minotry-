import type { Request, Response } from "express";
import { HTTP_STATUS, MESSAGES } from "../constants";
import { cartService } from "../services/cart.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/apiResponse";

export const cartController = {
  get: asyncHandler(async (req: Request, res: Response) => {
    const cart = await cartService.getCart(req.user!.id);
    sendSuccess(res, MESSAGES.CART_FETCHED, { cart }, HTTP_STATUS.OK);
  }),

  add: asyncHandler(async (req: Request, res: Response) => {
    const cart = await cartService.addItem(
      req.user!.id,
      req.body.productId as string,
      req.body.quantity as number
    );
    sendSuccess(res, MESSAGES.CART_UPDATED, { cart }, HTTP_STATUS.OK);
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    const cart = await cartService.setQuantity(
      req.user!.id,
      String(req.params.productId),
      req.body.quantity as number
    );
    sendSuccess(res, MESSAGES.CART_UPDATED, { cart }, HTTP_STATUS.OK);
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    const cart = await cartService.removeItem(req.user!.id, String(req.params.productId));
    sendSuccess(res, MESSAGES.CART_UPDATED, { cart }, HTTP_STATUS.OK);
  }),

  clear: asyncHandler(async (req: Request, res: Response) => {
    const cart = await cartService.clearCart(req.user!.id);
    sendSuccess(res, MESSAGES.CART_CLEARED, { cart }, HTTP_STATUS.OK);
  }),
};

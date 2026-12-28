import multer from "multer";
import type { Request, Response, NextFunction } from "express";
import { ERROR_CODES, HTTP_STATUS, MESSAGES } from "../constants";
import { AppError } from "../utils/AppError";

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      callback(
        new AppError(
          MESSAGES.INVALID_IMAGE,
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_IMAGE
        )
      );
      return;
    }
    callback(null, true);
  },
});

export function uploadProductImage(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  imageUpload.single("image")(req, res, (error?: unknown) => {
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      next(
        new AppError(
          MESSAGES.INVALID_IMAGE,
          tooLarge ? HTTP_STATUS.PAYLOAD_TOO_LARGE : HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.INVALID_IMAGE
        )
      );
      return;
    }
    next(error);
  });
}

import { Readable } from "node:stream";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.config";
import { ERROR_CODES, HTTP_STATUS, MESSAGES } from "../constants";
import { ProductModel } from "../models/product.model";
import { AppError } from "../utils/AppError";

const PRODUCT_IMAGE_FOLDER = "mintory/products";

function configureCloudinary(): void {
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new AppError(
      MESSAGES.CLOUDINARY_NOT_CONFIGURED,
      HTTP_STATUS.SERVICE_UNAVAILABLE,
      ERROR_CODES.CLOUDINARY_NOT_CONFIGURED
    );
  }

  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

export const imageService = {
  async uploadProductImage(buffer: Buffer): Promise<{ url: string; publicId: string }> {
    configureCloudinary();
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: PRODUCT_IMAGE_FOLDER,
          resource_type: "image",
          allowed_formats: ["jpg", "jpeg", "png", "webp"],
          overwrite: false,
          unique_filename: true,
        },
        (error, result) => {
          if (error) {
            reject(error);
            return;
          }
          if (!result?.secure_url || !result.public_id) {
            reject(new Error("Cloudinary did not return an image URL and public ID."));
            return;
          }
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      );

      Readable.from([buffer]).pipe(stream);
    });
  },

  async deleteProductImage(publicId: string): Promise<void> {
    configureCloudinary();
    if (!publicId.startsWith(`${PRODUCT_IMAGE_FOLDER}/`)) {
      throw new AppError(
        MESSAGES.INVALID_IMAGE,
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.INVALID_IMAGE
      );
    }
    const linkedProduct = await ProductModel.exists({
      imagePublicIds: publicId,
      isActive: true,
    });
    if (linkedProduct) {
      throw new AppError(
        MESSAGES.IMAGE_IN_USE,
        HTTP_STATUS.CONFLICT,
        ERROR_CODES.IMAGE_IN_USE
      );
    }

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
    if (result.result !== "ok" && result.result !== "not found") {
      throw new Error(`Cloudinary image deletion failed: ${result.result}`);
    }
  },
};

import mongoose, { Schema, type Document, type Model } from "mongoose";

export type CategoryIcon =
  | "laptop"
  | "headphones"
  | "cup"
  | "package"
  | "lamp"
  | "shield";

export interface ICategory extends Document {
  name: string;
  slug: string;
  description: string;
  iconKey: CategoryIcon;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description: { type: String, required: true, trim: true, maxlength: 200 },
    iconKey: {
      type: String,
      enum: ["laptop", "headphones", "cup", "package", "lamp", "shield"],
      required: true,
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

export const CategoryModel: Model<ICategory> =
  mongoose.models.Category || mongoose.model<ICategory>("Category", categorySchema);

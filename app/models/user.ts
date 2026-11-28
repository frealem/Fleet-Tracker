import mongoose, { Model, Schema, Document, Types } from "mongoose";

export interface IUserDocument extends Document {
  _id: Types.ObjectId;
  tenantId?: Types.ObjectId; // Optional for global CUSTOMER accounts
  full_name: string;
  email: string;
  password: string;
  phone: string;
  role: "SUPER_ADMIN" | "MANAGER" | "DRIVER" | "CUSTOMER";
}

const userSchema = new Schema<IUserDocument>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: false,
      index: true,
    },
    full_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    phone: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ["SUPER_ADMIN", "MANAGER", "DRIVER", "CUSTOMER"],
      default: "CUSTOMER",
      index: true,
    },
  },
  { timestamps: true }
);

export const User: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>("User", userSchema);
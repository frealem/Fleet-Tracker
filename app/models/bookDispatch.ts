// app/models/order.ts
import mongoose, { models, model, Schema } from "mongoose";

export interface ICoords {
  lat: number;
  lng: number;
}

export interface IOrder {
  tenantId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  origin: string;
  destination: string;
  originCoords: ICoords;
  destinationCoords: ICoords;
  driverLocation?: {
    lat: number;
    lng: number;
    updatedAt: Date;
  };
  cargoDetails: string;
  status: "PENDING" | "DISPATCHED" | "IN_TRANSIT" | "DELIVERED";
  assignedDriverId?: mongoose.Types.ObjectId;
  vehicleId?: mongoose.Types.ObjectId;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    originCoords: {
      lat: { type: Number, default: 8.9806 }, // Default Addis Ababa
      lng: { type: Number, default: 38.7578 },
    },
    destinationCoords: {
      lat: { type: Number, default: 8.5414 }, // Default Adama / Modjo corridor
      lng: { type: Number, default: 39.2683 },
    },
    driverLocation: {
      lat: { type: Number },
      lng: { type: Number },
      updatedAt: { type: Date },
    },
    cargoDetails: { type: String, required: true },
    status: {
      type: String,
      enum: ["PENDING", "DISPATCHED", "IN_TRANSIT", "DELIVERED"],
      default: "PENDING",
    },
    assignedDriverId: { type: Schema.Types.ObjectId, ref: "User" },
    vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle" },
    startedAt: { type: Date },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV === "development" && models.Order) {
  delete models.Order;
}

export const Order = models.Order || model<IOrder>("Order", orderSchema);
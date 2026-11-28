import mongoose, { Model, Schema } from "mongoose";

export interface ItripDocument extends Document {
  _id: mongoose.Types.ObjectId;
  tenantId: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  tripCode: string;
  driverId: mongoose.Types.ObjectId;
  vehicleId: mongoose.Types.ObjectId;
  origin: {
    address: string;
    location: {
      type: "Point";
      coordinates: [number, number]; // [lng, lat]
    };
  };
  destination: {
    address: string;
    location: {
      type: "Point";
      coordinates: [number, number]; // [lng, lat]
    };
  };
  status: "PENDING" | "DISPATCHED" | "EN_ROUTE" | "DELIVERED" | "CANCELLED";
  dispatchedAt: Date;
  deliveredAt: Date;
}

const PointSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
      required: true,
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true,
    },
  },
  { _id: false }
);

const tripSchema = new Schema<ItripDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tripCode: { type: String, required: true },
    driverId: { type: Schema.Types.ObjectId, ref: "Driver", required: false }, // Optional until manager assigns
    vehicleId: { type: Schema.Types.ObjectId, ref: "Vehicle", required: false }, // Optional until manager assigns
    origin: {
      address: { type: String, required: true, trim: true },
      location: { type: PointSchema, required: true },
    },
    destination: {
      address: { type: String, required: true, trim: true },
      location: { type: PointSchema, required: true },
    },
    status: {
      type: String,
      enum: ["PENDING", "DISPATCHED", "EN_ROUTE", "DELIVERED", "CANCELLED"],
      default: "PENDING",
      index: true,
    },
    dispatchedAt: { type: Date, default: Date.now },
    deliveredAt: { type: Date },
  },
  { timestamps: true }
);

// Performance indexes for multi-tenant and role lookups
tripSchema.index({ tenantId: 1, status: 1 });
tripSchema.index({ customerId: 1, status: 1 });
tripSchema.index({ driverId: 1, status: 1 });

export const Trip: Model<ItripDocument> =
  mongoose.models.Trip || mongoose.model<ItripDocument>("Trip", tripSchema);
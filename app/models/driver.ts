import { Model, Schema, Document, Types } from "mongoose";
import mongoose from "mongoose";

export interface IDriverDocument extends Document {
  _id: Types.ObjectId;
  tenantId: Types.ObjectId;
  full_name: string;
  email: string;
  phone: string;
  assignedVehicleId?: Types.ObjectId;
  isAvailable: boolean;
  location: {
    type: "Point";
    coordinates: [number, number]; // [lng, lat]
  };
  lastLocationUpdate: Date;
}

const DriverSchema = new Schema<IDriverDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true, index: true },
    full_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    assignedVehicleId: { type: Schema.Types.ObjectId, ref: 'Vehicle' },
    isAvailable: { type: Boolean, default: true, index: true },
    
    // GeoJSON Point for MongoDB spatial queries
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true,
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        default: [38.7578, 8.9806], // Default Addis Ababa coordinates
      },
    },
    lastLocationUpdate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

DriverSchema.index({ tenantId: 1, isAvailable: 1 });
DriverSchema.index({ location: '2dsphere' });

export const Driver: Model<IDriverDocument> =
  mongoose.models.Driver || mongoose.model<IDriverDocument>('Driver', DriverSchema);
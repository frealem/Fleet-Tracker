import mongoose, { models, model, Schema } from "mongoose";

export interface IOrder {
    tenantId: mongoose.Types.ObjectId;
    customerId: mongoose.Types.ObjectId;
    origin: string;
    destination: string;
    cargoDetails: string;
    status: "PENDING" | "DISPATCHED" | "DELIVERED";
    assignedDriverId?: mongoose.Types.ObjectId;
    createdAt: Date;
}

const orderSchema = new Schema<IOrder>({
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    cargoDetails: { type: String, required: true },
    status: { type: String, enum: ["PENDING", "DISPATCHED", "DELIVERED"], default: "PENDING" },
    assignedDriverId: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export const Order = models.Order || model<IOrder>("Order", orderSchema);
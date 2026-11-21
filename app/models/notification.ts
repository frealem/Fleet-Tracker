import mongoose, { models, model, Schema } from "mongoose";

export interface INotification {
    tenantId: mongoose.Types.ObjectId;
    recipientRole: "MANAGER" | "DRIVER" | "CUSTOMER";
    message: string;
    orderId: mongoose.Types.ObjectId;
    isRead: boolean;
    createdAt: Date;
}

const notificationSchema = new Schema<INotification>({
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    recipientRole: { type: String, enum: ["MANAGER", "DRIVER", "CUSTOMER"], required: true },
    message: { type: String, required: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    isRead: { type: Boolean, default: false },
}, { timestamps: true });

export const Notification = models.Notification || model<INotification>("Notification", notificationSchema);
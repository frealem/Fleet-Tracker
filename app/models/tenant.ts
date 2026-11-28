// app/models/tenant.ts
import mongoose, { Schema, model, models } from "mongoose";

const TenantSchema = new Schema({
    companyName: { type: String, required: true },
    subdomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
    contactEmail: { type: String, required: true },
    isActive: { type: Boolean, default: true },
}, { timestamps: true });

export const Tenant = models.Tenant || model("Tenant", TenantSchema);
// app/actions/fleetManagementAction.ts
'use server';

import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/app/models/user";
import { Vehicle } from "@/app/models/vehicle";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

const CreateDriverSchema = z.object({
  fullName: z.string().min(2, "Driver full name is required"),
  phone: z.string().min(9, "Valid phone number is required"),
  email: z.string().email("Valid email address is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const CreateVehicleSchema = z.object({
  plateNumber: z.string().min(3, "Plate number is required"),
  model: z.string().min(2, "Vehicle model is required"),
  capacityKg: z.coerce.number().min(1, "Capacity must be greater than 0").optional(),
});

export async function createCompanyDriverAction(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "MANAGER" || !session.user.tenantId) {
      return { success: false, error: "Unauthorized: Company Manager access required." };
    }

    const rawData = {
      fullName: formData.get("fullName") as string,
      phone: formData.get("phone") as string,
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    };

    const validated = CreateDriverSchema.safeParse(rawData);
    if (!validated.success) {
      const firstError = Object.values(validated.error.flatten().fieldErrors).flat()[0];
      return { success: false, error: firstError || "Invalid driver details." };
    }

    await connectToDatabase();
    const { fullName, phone, email, password } = validated.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return { success: false, error: "A user with this email already exists." };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      full_name: fullName.trim(),
      phone: phone.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: "DRIVER",
      tenantId: new mongoose.Types.ObjectId(session.user.tenantId),
    });

    revalidatePath("/dashboard/manager");
    return { success: true, message: `Driver ${fullName} registered successfully!` };
  } catch (error: any) {
    console.error("Error creating driver:", error);
    return { success: false, error: error.message || "Failed to register driver." };
  }
}

export async function createCompanyVehicleAction(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "MANAGER" || !session.user.tenantId) {
      return { success: false, error: "Unauthorized: Company Manager access required." };
    }

    const rawData = {
      plateNumber: formData.get("plateNumber") as string,
      model: formData.get("model") as string,
      capacityKg: formData.get("capacityKg") || 1000,
    };

    const validated = CreateVehicleSchema.safeParse(rawData);
    if (!validated.success) {
      const firstError = Object.values(validated.error.flatten().fieldErrors).flat()[0];
      return { success: false, error: firstError || "Invalid vehicle details." };
    }

    await connectToDatabase();
    const { plateNumber, model, capacityKg } = validated.data;
    const normalizedPlate = plateNumber.toUpperCase().trim();

    const existingVehicle = await Vehicle.findOne({
      plateNumber: normalizedPlate,
      tenantId: new mongoose.Types.ObjectId(session.user.tenantId),
    });

    if (existingVehicle) {
      return { success: false, error: `Vehicle with plate ${normalizedPlate} already exists in your fleet.` };
    }

    await Vehicle.create({
      tenantId: new mongoose.Types.ObjectId(session.user.tenantId),
      plateNumber: normalizedPlate,
      model: model.trim(),
      capacity: capacityKg || 1000,
      status: "IDLE",
    });

    revalidatePath("/dashboard/manager");
    return { success: true, message: `Vehicle ${normalizedPlate} added to fleet!` };
  } catch (error: any) {
    console.error("Error creating vehicle:", error);
    return { success: false, error: error.message || "Failed to register vehicle." };
  }
}
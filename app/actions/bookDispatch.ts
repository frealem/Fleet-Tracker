// src/app/actions/bookAction.ts
'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export async function createOrderAction(formData: FormData) {
  try {
    // 1. Debug what values are actually arriving in FormData
    console.log("RECEIVED FORM DATA:", {
      tenantId: formData.get("tenantId"),
      originAddress: formData.get("originAddress"),
      destinationAddress: formData.get("destinationAddress"),
      cargoDetails: formData.get("cargoDetails"),
    });

    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return { success: false, error: "You must be signed in to book a dispatch." };
    }

    await connectToDatabase();

    const tenantIdStr = formData.get("tenantId") as string;
    const origin = (formData.get("originAddress") as string)?.trim();
    const destination = (formData.get("destinationAddress") as string)?.trim();
    const cargoDetails = (formData.get("cargoDetails") as string)?.trim();

    if (!tenantIdStr || !origin || !destination || !cargoDetails) {
      return { success: false, error: "All fields including company selection are required." };
    }

    if (!mongoose.Types.ObjectId.isValid(tenantIdStr)) {
      return { success: false, error: "Invalid logistics company selected." };
    }

    const newOrder = await Order.create({
      tenantId: new mongoose.Types.ObjectId(tenantIdStr),
      customerId: new mongoose.Types.ObjectId(session.user.id),
      origin,
      destination,
      cargoDetails,
      status: "PENDING",
    });

    revalidatePath("/dashboard/customer");
    revalidatePath("/dashboard/manager");

    return {
      success: true,
      message: "Booking submitted successfully!",
      tripCode: newOrder._id.toString(),
    };
  } catch (error: any) {
    console.error("Booking error details:", error);
    return { success: false, error: error.message || "Failed to create booking." };
  }
}
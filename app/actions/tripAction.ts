// src/app/actions/tripAction.ts
'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export async function createOrderAction(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return { success: false, error: "You must be signed in to book a dispatch." };
    }

    await connectToDatabase();

    const tenantId = formData.get("tenantId") as string;
    const originAddress = (formData.get("originAddress") as string)?.trim();
    const destinationAddress = (formData.get("destinationAddress") as string)?.trim();
    const cargoDetails = (formData.get("cargoDetails") as string)?.trim() || "Standard Freight Cargo";

    if (!tenantId || !originAddress || !destinationAddress) {
      return { success: false, error: "Please select a company and fill in origin and destination addresses." };
    }

    const newOrder = await Order.create({
      tenantId: new mongoose.Types.ObjectId(tenantId),
      customerId: new mongoose.Types.ObjectId(session.user.id),
      origin: originAddress,
      destination: destinationAddress,
      cargoDetails,
      status: "PENDING",
    });

    const trackingCode = `ORD-${newOrder._id.toString().slice(-6).toUpperCase()}`;

    revalidatePath("/dashboard/customer");
    revalidatePath("/dashboard/customer/track");
    revalidatePath("/dashboard/manager");

    return {
      success: true,
      message: `Booking submitted successfully (${trackingCode})!`,
      tripCode: trackingCode,
      orderId: newOrder._id.toString(),
    };
  } catch (error: any) {
    console.error("Booking error:", error);
    return { success: false, error: error.message || "Failed to create booking." };
  }
}
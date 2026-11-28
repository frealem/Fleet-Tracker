// app/actions/managerDispatchAction.ts
'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import { Vehicle } from "@/app/models/vehicle";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export async function assignOrderDispatchAction(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "MANAGER" || !session.user.tenantId) {
      return { success: false, error: "Unauthorized: Company Manager access required." };
    }

    const orderId = formData.get("orderId") as string;
    const driverId = formData.get("driverId") as string;
    const vehicleId = formData.get("vehicleId") as string;

    if (!orderId || !driverId) {
      return { success: false, error: "Order ID and Driver selection are required." };
    }

    await connectToDatabase();

    const updatePayload: any = {
      assignedDriverId: new mongoose.Types.ObjectId(driverId),
      status: "DISPATCHED", // Driver sees dispatch & clicks "Start Trip"
      driverLocation: {
        lat: 8.9806,
        lng: 38.7578,
        updatedAt: new Date(),
      },
    };

    if (vehicleId && mongoose.Types.ObjectId.isValid(vehicleId)) {
      updatePayload.vehicleId = new mongoose.Types.ObjectId(vehicleId);
      await Vehicle.findByIdAndUpdate(vehicleId, { status: "ON_TRIP" });
    }

    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(orderId),
        tenantId: new mongoose.Types.ObjectId(session.user.tenantId),
      },
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    if (!updatedOrder) {
      return { success: false, error: "Order not found or does not belong to your company." };
    }

    revalidatePath("/dashboard/manager");
    revalidatePath("/dashboard/customer/track");
    revalidatePath("/dashboard/driver");

    return { success: true, message: "Order dispatched to driver!" };
  } catch (error: any) {
    console.error("Dispatch assignment error:", error);
    return { success: false, error: error.message || "Failed to dispatch order." };
  }
}

export async function completeOrderAction(orderId: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "MANAGER" || !session.user.tenantId) {
      return { success: false, error: "Unauthorized" };
    }

    await connectToDatabase();

    const order = await Order.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(orderId),
        tenantId: new mongoose.Types.ObjectId(session.user.tenantId),
      },
      { $set: { status: "DELIVERED", completedAt: new Date() } },
      { new: true }
    );

    if (!order) {
      return { success: false, error: "Order not found." };
    }

    if (order.vehicleId) {
      await Vehicle.findByIdAndUpdate(order.vehicleId, { status: "IDLE" });
    }

    revalidatePath("/dashboard/manager");
    revalidatePath("/dashboard/customer/track");
    revalidatePath("/dashboard/driver");

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
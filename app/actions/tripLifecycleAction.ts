// app/actions/tripLifecycleAction.ts
'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import { Vehicle } from "@/app/models/vehicle";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

// 1. ONLY DRIVER CAN START TRIP
export async function startTripAction(orderId: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "DRIVER" || !session.user.id) {
      return { success: false, error: "Unauthorized: Only the assigned driver can start this trip." };
    }

    await connectToDatabase();

    const order = await Order.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(orderId),
        assignedDriverId: new mongoose.Types.ObjectId(session.user.id),
        status: "DISPATCHED",
      },
      {
        $set: {
          status: "IN_TRANSIT",
          startedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!order) {
      return { success: false, error: "Dispatch not found or already started." };
    }

    revalidatePath("/dashboard/driver");
    revalidatePath("/dashboard/customer/track");
    revalidatePath("/dashboard/manager");

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to start trip." };
  }
}

// 2. ONLY CUSTOMER OR MANAGER CAN END TRIP
export async function endTripAction(orderId: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user.id) {
      return { success: false, error: "Unauthorized: Sign in required." };
    }

    const role = session.user.role;
    if (role !== "CUSTOMER" && role !== "MANAGER") {
      return { success: false, error: "Forbidden: Only the customer or company manager can end a trip." };
    }

    await connectToDatabase();

    // Scope ownership check by role
    const filter: any = {
      _id: new mongoose.Types.ObjectId(orderId),
      status: { $in: ["DISPATCHED", "IN_TRANSIT"] },
    };

    if (role === "CUSTOMER") {
      filter.customerId = new mongoose.Types.ObjectId(session.user.id);
    } else if (role === "MANAGER") {
      if (!session.user.tenantId) {
        return { success: false, error: "Manager tenant missing." };
      }
      filter.tenantId = new mongoose.Types.ObjectId(session.user.tenantId);
    }

    const order = await Order.findOneAndUpdate(
      filter,
      {
        $set: {
          status: "DELIVERED",
          completedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!order) {
      return { success: false, error: "Active order not found or permission denied." };
    }

    // Release vehicle back to IDLE
    if (order.vehicleId) {
      await Vehicle.findByIdAndUpdate(order.vehicleId, { status: "IDLE" });
    }

    revalidatePath("/dashboard/driver");
    revalidatePath("/dashboard/customer/track");
    revalidatePath("/dashboard/manager");

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to end trip." };
  }
}
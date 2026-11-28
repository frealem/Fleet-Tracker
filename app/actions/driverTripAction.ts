// app/actions/driverTripAction.ts
'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import { Vehicle } from "@/app/models/vehicle";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export async function startTripAction(orderId: string, initialCoords?: { lat: number; lng: number }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "DRIVER" || !session.user.id) {
      return { success: false, error: "Unauthorized: Driver access required." };
    }

    await connectToDatabase();

    const updateFields: any = {
      status: "IN_TRANSIT",
      startedAt: new Date(),
    };

    if (initialCoords) {
      updateFields.originCoords = initialCoords;
      updateFields.driverLocation = {
        lat: initialCoords.lat,
        lng: initialCoords.lng,
        updatedAt: new Date(),
      };
    }

    const order = await Order.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(orderId),
        assignedDriverId: new mongoose.Types.ObjectId(session.user.id),
      },
      { $set: updateFields },
      { new: true }
    );

    if (!order) {
      return { success: false, error: "Dispatch not found or not assigned to you." };
    }

    revalidatePath("/dashboard/driver");
    revalidatePath("/dashboard/customer/track");
    revalidatePath("/dashboard/manager");

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to start trip." };
  }
}

export async function updateDriverLocationAction(orderId: string, lat: number, lng: number) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "DRIVER" || !session.user.id) {
      return { success: false, error: "Unauthorized" };
    }

    await connectToDatabase();

    await Order.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(orderId),
        assignedDriverId: new mongoose.Types.ObjectId(session.user.id),
        status: "IN_TRANSIT",
      },
      {
        $set: {
          driverLocation: {
            lat,
            lng,
            updatedAt: new Date(),
          },
        },
      }
    );

    revalidatePath("/dashboard/customer/track");
    revalidatePath("/dashboard/driver");

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function driverCompleteDeliveryAction(orderId: string) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "DRIVER" || !session.user.id) {
      return { success: false, error: "Unauthorized" };
    }

    await connectToDatabase();

    const order = await Order.findOneAndUpdate(
      {
        _id: new mongoose.Types.ObjectId(orderId),
        assignedDriverId: new mongoose.Types.ObjectId(session.user.id),
      },
      { $set: { status: "DELIVERED", completedAt: new Date() } },
      { new: true }
    );

    if (!order) {
      return { success: false, error: "Trip not found." };
    }

    if (order.vehicleId) {
      await Vehicle.findByIdAndUpdate(order.vehicleId, { status: "IDLE" });
    }

    revalidatePath("/dashboard/driver");
    revalidatePath("/dashboard/manager");
    revalidatePath("/dashboard/customer/track");

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
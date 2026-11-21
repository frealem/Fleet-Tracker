// app/actions/manager.ts
"use server";

import { auth } from "@/app/auth";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import { Notification } from "@/app/models/notification";
import { revalidatePath } from "next/cache";

// Fetch pending orders and notifications for the manager's tenant
export async function getManagerDashboardData() {
    const session = await auth();

    if (!session || session.user.role !== "MANAGER") {
        throw new Error("Unauthorized: Manager access required.");
    }

    await connectToDatabase();

    const tenantId = session.user.tenantId;

    // Fetch pending orders
    const orders = await Order.find({ tenantId, status: "PENDING" })
        .populate("customerId", "full_name email")
        .sort({ createdAt: -1 })
        .lean();

    // Fetch unread notifications
    const notifications = await Notification.find({ tenantId, recipientRole: "MANAGER", isRead: false })
        .sort({ createdAt: -1 })
        .lean();

    // Convert MongoDB objects to plain JSON-safe objects for Client Components
    return {
        orders: JSON.parse(JSON.stringify(orders)),
        notifications: JSON.parse(JSON.stringify(notifications)),
    };
}

// Action to dispatch an order
export async function dispatchOrderAction(orderId: string) {
    const session = await auth();

    if (!session || session.user.role !== "MANAGER") {
        throw new Error("Unauthorized");
    }

    await connectToDatabase();

    // 1. Update order status to DISPATCHED
    const updatedOrder = await Order.findByIdAndUpdate(
        orderId,
        { status: "DISPATCHED" },
        { new: true }
    );

    if (!updatedOrder) {
        throw new Error("Order not found");
    }

    // 2. Mark related notifications as read
    await Notification.updateMany(
        { orderId: orderId, recipientRole: "MANAGER" },
        { isRead: true }
    );

    revalidatePath("/dashboard");
    return { success: true, message: `Order #${orderId.slice(-6)} successfully dispatched!` };
}
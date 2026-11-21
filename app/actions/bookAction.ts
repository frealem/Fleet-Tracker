
"use server";


import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import { Notification } from "@/app/models/notification";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";



export async function createOrderAction(formData: FormData) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        throw new Error("Unauthorized: Please sign in to book a dispatch.");

    }

    if(session.user.role !=="CUSTOMER"){
        throw new Error("Forbidden: Only customers can submit freight bookings.");

    }
    const origin = formData.get("origin") as string;
    const destination = formData.get("destination") as string;
    const cargoDetails = formData.get("cargoDetails") as string;

    if (!origin || !destination || !cargoDetails) {
        throw new Error("All fields are required.");
    }

    await connectToDatabase();

    // 1. Create and save the new order
    const newOrder = await Order.create({
        tenantId: session.user.tenantId,
        customerId: session.user.email,
        origin,
        destination,
        cargoDetails,
        status: "PENDING",
    });

    // 2. Create a notification for the manager(s) of this tenant
    await Notification.create({
        tenantId: session.user.tenantId,
        recipientRole: "MANAGER",
        message: `New freight booking placed by ${session.user.full_name} (${origin} → ${destination})`,
        orderId: newOrder._id,
    });

    // 3. Revalidate the dashboard paths so the UI updates instantly
    revalidatePath("/dashboard");

    return { success: true, message: "Dispatch booked successfully! Manager notified." };
}
// app/actions/customerAccountAction.ts
'use server';

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/app/models/user";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export async function updateCustomerProfile(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "CUSTOMER" || !session.user.id) {
      return { success: false, error: "Unauthorized access." };
    }

    const full_name = (formData.get("full_name") as string)?.trim();
    const phone = (formData.get("phone") as string)?.trim();

    if (!full_name) {
      return { success: false, error: "Full name cannot be empty." };
    }

    await connectToDatabase();

    await User.findByIdAndUpdate(
      new mongoose.Types.ObjectId(session.user.id),
      {
        $set: {
          full_name,
          phone: phone || "",
        },
      },
      { new: true }
    );

    revalidatePath("/dashboard/customer/account");
    revalidatePath("/dashboard/customer");

    return { success: true, message: "Profile updated successfully!" };
  } catch (error: any) {
    console.error("Profile update error:", error);
    return { success: false, error: error.message || "Failed to update profile." };
  }
}
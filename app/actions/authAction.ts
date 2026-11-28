"use server";

import { connectToDatabase } from "@/lib/db";
import { User } from "@/app/models/user";
import bcrypt from "bcryptjs";

export async function registerUser(formData: FormData) {
  try {
    await connectToDatabase();

    const full_name = (formData.get("full_name") as string)?.trim();
    const phone = (formData.get("phone") as string)?.trim();
    const email = (formData.get("email") as string)?.trim().toLowerCase();
    const password = formData.get("password") as string;

    if (!full_name || !phone || !email || !password) {
      return { success: false, error: "All fields are required." };
    }

    if (password.length < 6) {
      return { success: false, error: "Password must be at least 6 characters." };
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return { success: false, error: "An account with this email already exists." };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      full_name,
      phone,
      email,
      password: hashedPassword,
      role: "CUSTOMER",
    });

    return {
      success: true,
      user: {
        id: newUser._id.toString(),
        email: newUser.email,
        role: newUser.role,
        full_name: newUser.full_name,
      },
    };
  } catch (error: any) {
    console.error("Registration error:", error);
    return {
      success: false,
      error: error.message || "Registration failed. Please try again.",
    };
  }
}
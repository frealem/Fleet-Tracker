// app/actions/superAdminAction.ts
'use server';

import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { User } from "@/app/models/user";
import { Tenant } from "@/app/models/tenant";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";

const CreateManagerSchema = z.object({
    companyName: z.string().min(2, "Company name is required"),
    subdomain: z.string().min(2, "Subdomain is required"),
    managerName: z.string().min(2, "Manager name is required"),
    managerPhone: z.string().min(9, "Valid phone number is required"),
    managerEmail: z.string().email("Invalid email address"),
    managerPassword: z.string().min(6, "Password must be at least 6 characters long"),
});

export async function createTenantManagerAction(prevState: any, formData: FormData) {
    let createdTenantId: string | null = null;

    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "SUPER_ADMIN") {
            return { success: false, message: "Unauthorized: SuperAdmin access required." };
        }

        const rawData = {
            companyName: formData.get("companyName") as string,
            subdomain: formData.get("subdomain") as string,
            managerName: formData.get("managerName") as string,
            managerPhone: formData.get("managerPhone") as string,
            managerEmail: formData.get("managerEmail") as string,
            managerPassword: formData.get("managerPassword") as string,
        };

        const validatedData = CreateManagerSchema.safeParse(rawData);
        if (!validatedData.success) {
            const firstError = Object.values(validatedData.error.flatten().fieldErrors).flat()[0];
            return { success: false, message: firstError || "Validation failed" };
        }

        await connectToDatabase();
        const { companyName, subdomain, managerName, managerPhone, managerEmail, managerPassword } = validatedData.data;
        const normalizedSubdomain = subdomain.toLowerCase().trim();
        const normalizedEmail = managerEmail.toLowerCase().trim();

        // 1. Check if subdomain already exists
        const existingTenant = await Tenant.findOne({ subdomain: normalizedSubdomain });
        if (existingTenant) {
            return { success: false, message: "Subdomain already exists." };
        }

        // 2. Check if email already exists in User collection
        const existingEmail = await User.findOne({ email: normalizedEmail });
        if (existingEmail) {
            return { success: false, message: "Email already exists." };
        }

        // 3. Create tenant company document
        const newTenant = await Tenant.create({
            companyName: companyName.trim(),
            subdomain: normalizedSubdomain,
            contactEmail: normalizedEmail,
            isActive: true,
        });
        createdTenantId = newTenant._id.toString();

        const hashedPassword = await bcrypt.hash(managerPassword, 10);

        // 4. Create the manager user document including phone number
        await User.create({
            full_name: managerName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "MANAGER",
            phone: managerPhone.trim(),
            tenantId: newTenant._id,
        });

        return { success: true, message: "Tenant and manager created successfully." };
    } catch (error: any) {
        console.error("Error creating tenant manager:", error);

        // Rollback tenant creation if manager creation fails
        if (createdTenantId) {
            await Tenant.findByIdAndDelete(createdTenantId).catch(() => {});
        }

        return { success: false, message: "An error occurred while creating tenant and manager.", error: error.message };
    }
}
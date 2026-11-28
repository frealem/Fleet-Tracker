// app/api/tenants/route.ts
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Tenant } from "@/app/models/tenant";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    
    // Fetch all active tenants created by the SuperAdmin
    const tenants = await Tenant.find({ isActive: { $ne: false } }).select("_id companyName subdomain").lean();

    return NextResponse.json({
      success: true,
      tenants: tenants.map((t: any) => ({
        _id: t._id.toString(),
        name: t.companyName || t.name || "Logistics Partner",
        slug: t.subdomain,
      })),
    });
  } catch (error: any) {
    console.error("Failed to fetch tenants:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load tenants" },
      { status: 500 }
    );
  }
}
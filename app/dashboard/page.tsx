// app/dashboard/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";

export default async function DashboardRootPage() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        redirect("/login");
    }

    const role = session.user.role;

    if (role === "MANAGER") {
        redirect("/dashboard/manager");
    } else if (role === "DRIVER") {
        redirect("/dashboard/driver");
    } else if (role === "CUSTOMER") {
        redirect("/dashboard/customer");
    }

    return (
        <div>
            <h1>Welcome to FleetPulse Dashboard</h1>
            <p>Your role is unassigned or unrecognized.</p>
        </div>
    );
}
// app/dashboard/layout.tsx
import { authOptions } from "@/lib/authOptions";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {

    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-emerald-950 text-white">
            {/* You can place shared dashboard headers, sidebars, or navigation here */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
                {children}
            </div>
        </div>
    );
}
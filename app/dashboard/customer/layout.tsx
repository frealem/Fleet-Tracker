// app/dashboard/customer/layout.tsx
import Link from "next/link";

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="py-8 max-w-6xl mx-auto px-4">
      <div>
        <h1 className="flex items-center justify-center font-bold font-mono my-2 lg:my-6 text-xl">
          CUSTOMER DASHBOARD
        </h1>
        <p className="m-3 rounded-2xl shadow-2xl shadow-emerald-500/20 bg-slate-900/50 border border-slate-800 p-4 md:p-10 text-emerald-400 text-sm">
          You can manage your activity here. Book a dispatch, track what you ordered, and manage your account. Everything is set up here for our dear customer. You can also contact the manager using the contact information in the tracking area.
        </p>
      </div>

      {/* Navigation Tabs using standard Next.js Links */}
      <div className="flex justify-around border-b border-slate-800 pb-4 mb-6">
        <Link
          href="/dashboard/customer/track"
          className="font-mono text-slate-300 hover:text-emerald-400 transition"
        >
          Tracking
        </Link>
        <Link
          href="/dashboard/customer/book"
          className="font-mono text-slate-300 hover:text-emerald-400 transition"
        >
          Book Now
        </Link>
        <Link
          href="/dashboard/customer/account"
          className="font-mono text-slate-300 hover:text-emerald-400 transition"
        >
          Account
        </Link>
      </div>

      <main>{children}</main>
    </div>
  );
}
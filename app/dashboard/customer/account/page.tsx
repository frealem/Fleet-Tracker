// app/dashboard/customer/account/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/app/models/user";
import { updateCustomerProfile } from "@/app/actions/customerAccountAction";
import { LogoutButton } from "@/components/logoutButton";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

export default async function CustomerAccountPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "CUSTOMER" || !session.user.id) {
    redirect("/login");
  }

  await connectToDatabase();
  const dbUser = (await User.findById(session.user.id).lean()) as any;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header Info */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 md:p-8 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h2 className="text-xl font-bold text-white">Account Settings</h2>
            <p className="text-xs text-slate-400 mt-1">
              Manage your personal credentials, contact phone, and security preferences.
            </p>
          </div>

          <LogoutButton className="rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-4 py-2 text-xs font-semibold text-red-400 transition" />
        </div>

        {/* Profile Update Form */}
        <form
          action={async (formData) => {
            'use server';
            await updateCustomerProfile(formData);
          }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                name="full_name"
                defaultValue={dbUser?.full_name || session.user.name || ""}
                required
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none transition"
              />
            </div>

            {/* Email (Read-only) */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Email Address (Locked)
              </label>
              <input
                type="email"
                disabled
                defaultValue={dbUser?.email || session.user.email || ""}
                className="w-full rounded-xl bg-slate-950/50 border border-slate-800/80 px-4 py-3 text-sm text-slate-500 cursor-not-allowed select-none"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                defaultValue={dbUser?.phone || ""}
                placeholder="+251 9XXXXXXXX"
                className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none transition"
              />
            </div>

            {/* Role / Membership Status */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Account Role
              </label>
              <div className="flex items-center h-[46px] px-4 rounded-xl bg-slate-950/50 border border-slate-800 text-xs font-mono text-emerald-400">
                CUSTOMER / SHIPPER
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-emerald-500/20 transition active:scale-[0.98]"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* Security & System Info */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 md:p-8 space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider">
          System & Security Info
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-400">
          <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-1">
            <p className="text-slate-500 uppercase tracking-wider">Account ID</p>
            <p className="font-mono text-slate-300">{session.user.id}</p>
          </div>
          <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-1">
            <p className="text-slate-500 uppercase tracking-wider">Member Since</p>
            <p className="font-mono text-slate-300">
              {dbUser?.createdAt ? new Date(dbUser.createdAt).toLocaleDateString() : "Active Session"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
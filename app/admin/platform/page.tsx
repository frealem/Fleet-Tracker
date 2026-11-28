'use client';

import { useState } from "react";
import { createTenantManagerAction } from "@/app/actions/superAdminAction";
import { Building2, UserPlus, ShieldAlert, CheckCircle2, ArrowRight } from "lucide-react";

export default function SuperAdminPlatformPage() {
  const [state, setState] = useState<{ success?: boolean; message?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setState(null);

    const formData = new FormData(e.currentTarget);
    const result = await createTenantManagerAction(null, formData);
    
    setState(result);
    setIsLoading(false);
    if (result.success) {
      e.currentTarget.reset();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-12 text-slate-100">
      <div className="mx-auto max-w-2xl space-y-8">
        
        {/* Header */}
        <div className="border-b border-slate-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SuperAdmin Control Panel</h1>
              <p className="text-sm text-slate-400">Onboard new logistics companies and assign company managers.</p>
            </div>
          </div>
        </div>

        {/* Status Banners */}
        {state?.success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <p>{state.message}</p>
          </div>
        )}

        {state && !state.success && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <p>{state.message}</p>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-8 backdrop-blur-xl shadow-2xl">
          
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Building2 className="h-5 w-5 text-emerald-500" /> Company (Tenant) Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">Company Name</label>
                <input
                  type="text"
                  name="companyName"
                  required
                  placeholder="Alpha Logistics"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">Subdomain Key</label>
                <input
                  type="text"
                  name="subdomain"
                  required
                  placeholder="alpha"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-800" />

<div className="space-y-4">
  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
    <UserPlus className="h-5 w-5 text-emerald-500" /> Assign Company Manager
  </h2>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">Manager Full Name</label>
      <input
        type="text"
        name="managerName"
        required
        placeholder="John Doe"
        className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
      />
    </div>
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">Manager Phone Number</label>
      <input
        type="tel"
        name="managerPhone"
        required
        placeholder="+251911223344"
        className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
      />
    </div>
  </div>

  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">Manager Email</label>
      <input
        type="email"
        name="managerEmail"
        required
        placeholder="manager@alphalogistics.com"
        className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
      />
    </div>
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">Temporary Password</label>
      <input
        type="password"
        name="managerPassword"
        required
        placeholder="••••••••"
        className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
      />
    </div>
  </div>
</div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500 disabled:opacity-50 transition-all"
          >
            {isLoading ? "Provisioning Tenant..." : "Create Tenant & Manager Account"}
            <ArrowRight className="h-4 w-4" />
          </button>

        </form>

      </div>
    </div>
  );
}
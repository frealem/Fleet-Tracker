// src/app/dashboard/customer/account/page.tsx
'use client';

import { signOut, useSession } from "next-auth/react";
import { LogOut, User, Mail, Shield } from "lucide-react";

export default function CustomerAccountPage() {
    const { data: session } = useSession();

    return (
        <div className="space-y-6 max-w-2xl mx-auto py-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 md:p-8 shadow-xl backdrop-blur-xl">
                <h2 className="font-mono text-xl font-bold text-white mb-6 border-b border-slate-800 pb-4">
                    Customer Account Profile
                </h2>

                <div className="space-y-4">
                    {/* Name Card */}
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400">
                            <User className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Full Name</p>
                            <p className="text-sm font-semibold text-white">
                                {session?.user?.name || session?.user?.full_name || 'Customer User'}
                            </p>
                        </div>
                    </div>

                    {/* Email Card */}
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400">
                            <Mail className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Email Address</p>
                            <p className="text-sm font-semibold text-white">
                                {session?.user?.email || 'N/A'}
                            </p>
                        </div>
                    </div>

                    {/* Role Card */}
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400">
                            <Shield className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-mono">Account Role</p>
                            <p className="text-sm font-semibold text-emerald-400 uppercase">
                                {session?.user?.role || 'CUSTOMER'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Logout Action */}
                <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between items-center">
                    <p className="text-xs text-slate-500">
                        your security is our priority. Sign out when you're done to keep your account safe.
                    </p>
                    <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="flex items-center gap-2 rounded-xl bg-rose-600/20 border border-rose-500/30 px-5 py-3 text-sm font-semibold text-rose-400 hover:bg-rose-600 hover:text-white transition-all shadow-lg shadow-rose-950/20"
                    >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
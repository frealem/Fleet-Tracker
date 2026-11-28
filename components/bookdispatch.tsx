// src/components/bookdispatch.tsx
'use client';

import { createOrderAction } from "@/app/actions/bookDispatch";
import { X, Mail, PhoneCall, ArrowRight, Loader2, Building2, MapPin, Navigation, Package } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function BookDispatch() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [tenants, setTenants] = useState<any[]>([]);

    // Fetch registered logistics companies (tenants) so customers can choose one
    useEffect(() => {
        async function fetchTenants() {
            try {
                const res = await fetch("/api/tenants");
                const data = await res.json();
                if (data.success) {
                    setTenants(data.tenants);
                } else if (Array.isArray(data)) {
                    setTenants(data);
                }
            } catch (err) {
                console.error("Failed to load tenants", err);
            }
        }
        fetchTenants();
    }, []);

async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsLoading(true);
        setSuccessMessage(null);
        setErrorMessage(null);

        const formData = new FormData(e.currentTarget);

        try {
            // Explicitly cast result as any so TypeScript allows accessing .success, .message, .tripCode, and .error
            const result = (await createOrderAction(formData)) as any;
            
            if (result && result.success) {
                setSuccessMessage(result.message || `Dispatch booked successfully! Trip code: ${result.tripCode}`);
                setTimeout(() => {
                    router.push("/dashboard/customer/track");
                }, 1500);
            } else {
                setErrorMessage(result?.error || "Failed to book dispatch.");
            }
        } catch (error: any) {
            setErrorMessage(error.message || "Failed to book dispatch.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 m-5 max-w-7xl mx-auto">
            
            {/* Main Booking Form */}
            <div className="lg:col-span-2 rounded-2xl border border-emerald-500/30 bg-slate-900/50 p-6 md:p-8 shadow-xl shadow-emerald-950/20 backdrop-blur-xl">
                <div className="mb-6">
                    <h2 className="font-mono text-xl font-bold text-white">New Freight Booking</h2>
                    <p className="text-sm text-slate-400 mt-1">Select a logistics partner and submit details to request a new dispatch.</p>
                </div>

                {successMessage && (
                    <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
                        {successMessage}
                    </div>
                )}

                {errorMessage && (
                    <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Tenant / Company Selection */}
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                            Select Logistics Company
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                                <Building2 className="h-4 w-4" />
                            </div>
                            <select 
                                name="tenantId"
                                required
                                defaultValue=""
                                className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3 pl-10 text-sm text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                            >
                                <option value="" disabled>-- Choose Company Partner --</option>
                                {tenants.map((t) => (
                                    <option key={t._id} value={t._id}>
                                        {t.name || t.companyName || "Logistics Partner"}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Origin Location */}
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                            Origin Location
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                                <MapPin className="h-4 w-4" />
                            </div>
                            <input 
                                name="originAddress"
                                type="text" 
                                required
                                className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3 pl-10 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all" 
                                placeholder="Enter origin address (e.g., Bole Warehouse, Addis Ababa)" 
                            />
                        </div>
                    </div>

                    {/* Destination Location */}
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                            Destination Location
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                                <Navigation className="h-4 w-4" />
                            </div>
                            <input 
                                name="destinationAddress"
                                type="text" 
                                required
                                className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3 pl-10 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all" 
                                placeholder="Enter destination address (e.g., Adama Industrial Park)" 
                            />
                        </div>
                    </div>

                    {/* Cargo Description */}
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                            Cargo Description & Weight
                        </label>
                        <div className="relative">
                            <div className="absolute top-3.5 left-3.5 pointer-events-none text-slate-500">
                                <Package className="h-4 w-4" />
                            </div>
                            <textarea
                                name="cargoDetails"
                                rows={3}
                                required
                                placeholder="e.g., 5 Pallets of Electronics (~250 kg)"
                                className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3 pl-10 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="group relative flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:opacity-50 transition-all mt-4"
                    >
                        {isLoading ? (
                            <span className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Booking dispatch...
                            </span>
                        ) : (
                            <>
                                Book Now
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Contact Manager Sidebar */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl backdrop-blur-xl flex flex-col justify-between">
                <div>
                    <h2 className="font-mono text-lg font-bold text-white text-center">Contact The Manager</h2>
                    <p className="text-xs text-slate-400 text-center mt-1">Write email or call for urgent discussions</p>
                </div>

                <div className="my-8 flex gap-4 justify-center items-center">
                    <a href="tel:+251900000000" className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all shadow-lg">
                        <PhoneCall className="h-5 w-5" />
                    </a>
                    <a href="mailto:manager@fleetpulse.com" className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all shadow-lg">
                        <Mail className="h-5 w-5" />
                    </a>
                    <a href="https://x.com" target="_blank" rel="noreferrer" className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all shadow-lg">
                        <X className="h-5 w-5" />
                    </a>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-center">
                    <p className="text-xs text-slate-400">Response time: <span className="text-emerald-400 font-semibold">&lt; 15 mins</span></p>
                </div>
            </div>

        </div>
    );
}
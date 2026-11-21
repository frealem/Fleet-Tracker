'use client';

import { createOrderAction } from "@/app/actions/bookAction";
import { X, Mail, PhoneCall, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";

export default function BookDispatch() {
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        setSuccessMessage(null);

        const origin = formData.get("origin");
        const destination = formData.get("destination");
        const cargoDetails = formData.get("cargoDetails");

        // Simulate server action or API call
        try {
        const result = await createOrderAction(formData);
        setSuccessMessage(result.message);
    } catch (error: any) {
        setSuccessMessage(error.message || "Failed to book dispatch.");
    } finally {
        setIsLoading(false);
    }

        setTimeout(() => {
            setIsLoading(false);
            setSuccessMessage("Dispatch booked successfully! The manager has been notified.");
        }, 1500);
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 m-5">
            
            
            <div className="lg:col-span-2 rounded-2xl border-2 border-emerald-500/50 bg-slate-900/50 p-6 shadow-xl shadow-emerald-950/20 backdrop-blur-xl">
                <div className="mb-6">
                    <h2 className="font-mono text-xl font-bold text-white">New Freight Booking</h2>
                    <p className="text-sm text-slate-400 mt-1">Submit details to request a new fleet dispatch from the manager.</p>
                </div>

                {successMessage && (
                    <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
                        {successMessage}
                    </div>
                )}

                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                            Origin Location
                        </label>
                        <input 
                            name="origin"
                            type="text" 
                            required
                            className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all" 
                            placeholder="Enter origin location (e.g. Warehouse A)" 
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                            Destination Location
                        </label>
                        <input 
                            name="destination"
                            type="text" 
                            required
                            className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all" 
                            placeholder="Enter destination location (e.g. Bishoftu Hub)" 
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
                            Cargo Description & Weight
                        </label>
                        <textarea
                            name="cargoDetails"
                            rows={3}
                            required
                            placeholder="e.g. 5 Pallets of Electronics (~250 kg)"
                            className="w-full rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        />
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

            {/* Contact Manager Section */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl backdrop-blur-xl flex flex-col justify-between">
                <div>
                    <h2 className="font-mono text-lg font-bold text-white text-center">Contact The Manager</h2>
                    <p className="text-xs text-slate-400 text-center mt-1">Write email or call for urgent discussions</p>
                </div>

                <div className="my-8 flex gap-6 justify-center items-center">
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
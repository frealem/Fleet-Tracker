// components/assignOrderForm.tsx
'use client';

import { useState } from "react";
import { assignOrderDispatchAction } from "@/app/actions/managerDispatchAction";
import { Loader2, Truck, UserCheck, Package, MapPin, Navigation } from "lucide-react";

interface AssignOrderFormProps {
  order: {
    _id: string;
    origin: string;
    destination: string;
    cargoDetails: string;
    customerName: string;
    customerPhone: string;
    createdAt: string;
  };
  drivers: { _id: string; fullName: string; phone: string }[];
  vehicles: { _id: string; plateNumber: string; model: string }[];
}

export default function AssignOrderForm({ order, drivers, vehicles }: AssignOrderFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const res = await assignOrderDispatchAction(formData);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Failed to assign dispatch.");
    }
  }

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/90 p-5 space-y-4">
      {/* Customer & Order Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <span className="text-xs font-mono bg-amber-500/10 border border-amber-500/30 text-amber-400 px-2.5 py-0.5 rounded">
            PENDING • #{order._id.slice(-6).toUpperCase()}
          </span>
          <p className="text-sm font-semibold text-white mt-1.5">
            Client: {order.customerName} <span className="text-slate-400 font-normal">({order.customerPhone})</span>
          </p>
        </div>
      </div>

      {/* Route & Cargo Details */}
      <div className="space-y-2 text-xs text-slate-300 bg-slate-950/60 p-3.5 rounded-lg border border-slate-800/80">
        <p className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span className="text-slate-400">From:</span> {order.origin}
        </p>
        <p className="flex items-center gap-2">
          <Navigation className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
          <span className="text-slate-400">To:</span> {order.destination}
        </p>
        <p className="flex items-start gap-2 pt-1 border-t border-slate-800/60">
          <Package className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
          <span>{order.cargoDetails}</span>
        </p>
      </div>

      {/* Driver & Vehicle Assignment Form */}
      <form action={handleSubmit} className="space-y-3">
        <input type="hidden" name="orderId" value={order._id} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Assign Driver *
            </label>
            <select
              name="driverId"
              required
              defaultValue=""
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="" disabled>-- Choose Driver --</option>
              {drivers.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.fullName} ({d.phone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Assign Vehicle (Optional)
            </label>
            <select
              name="vehicleId"
              defaultValue=""
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="">-- Select Idle Vehicle --</option>
              {vehicles.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.plateNumber} - {v.model}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <button
          type="submit"
          disabled={loading || drivers.length === 0}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2.5 text-xs font-semibold text-white transition"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Dispatching...
            </>
          ) : drivers.length === 0 ? (
            "No Drivers Registered in Company"
          ) : (
            <>
              <UserCheck className="h-3.5 w-3.5" />
              Accept & Dispatch Order
            </>
          )}
        </button>
      </form>
    </div>
  );
}
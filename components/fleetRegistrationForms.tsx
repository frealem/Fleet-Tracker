// components/fleetRegistrationForms.tsx
'use client';

import { useState, useRef } from "react";
import { createCompanyDriverAction, createCompanyVehicleAction } from "@/app/actions/fleetManagementAction";
import { UserPlus, Truck, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

export default function FleetRegistrationForms() {
  const driverFormRef = useRef<HTMLFormElement>(null);
  const vehicleFormRef = useRef<HTMLFormElement>(null);

  const [driverLoading, setDriverLoading] = useState(false);
  const [driverStatus, setDriverStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [vehicleLoading, setVehicleLoading] = useState(false);
  const [vehicleStatus, setVehicleStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleDriverSubmit(formData: FormData) {
    setDriverLoading(true);
    setDriverStatus(null);

    const res = await createCompanyDriverAction(formData);
    setDriverLoading(false);

    if (res.success) {
      setDriverStatus({ type: "success", text: res.message || "Driver added!" });
      driverFormRef.current?.reset();
    } else {
      setDriverStatus({ type: "error", text: res.error || "Failed to add driver." });
    }
  }

  async function handleVehicleSubmit(formData: FormData) {
    setVehicleLoading(true);
    setVehicleStatus(null);

    const res = await createCompanyVehicleAction(formData);
    setVehicleLoading(false);

    if (res.success) {
      setVehicleStatus({ type: "success", text: res.message || "Vehicle added!" });
      vehicleFormRef.current?.reset();
    } else {
      setVehicleStatus({ type: "error", text: res.error || "Failed to add vehicle." });
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Register Driver Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <UserPlus className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Register Company Driver</h2>
            <p className="text-xs text-slate-400">Creates a driver account linked to your company</p>
          </div>
        </div>

        {driverStatus && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-lg border p-3 text-xs ${
              driverStatus.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-rose-500/30 bg-rose-500/10 text-rose-400"
            }`}
          >
            {driverStatus.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{driverStatus.text}</span>
          </div>
        )}

        <form ref={driverFormRef} action={handleDriverSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Driver Full Name *
              </label>
              <input
                name="fullName"
                type="text"
                required
                placeholder="Abebe Kebede"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Phone Number *
              </label>
              <input
                name="phone"
                type="tel"
                required
                placeholder="+251911000000"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Login Email *
              </label>
              <input
                name="email"
                type="email"
                required
                placeholder="driver@company.com"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Temporary Password *
              </label>
              <input
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={driverLoading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2.5 text-xs font-semibold text-white transition mt-2"
          >
            {driverLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Registering Driver...
              </>
            ) : (
              "Add Driver to Fleet"
            )}
          </button>
        </form>
      </div>

      {/* Register Vehicle Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-xl">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Register Company Vehicle</h2>
            <p className="text-xs text-slate-400">Adds an idle truck or van available for dispatch</p>
          </div>
        </div>

        {vehicleStatus && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-lg border p-3 text-xs ${
              vehicleStatus.type === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-rose-500/30 bg-rose-500/10 text-rose-400"
            }`}
          >
            {vehicleStatus.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{vehicleStatus.text}</span>
          </div>
        )}

        <form ref={vehicleFormRef} action={handleVehicleSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Plate Number *
              </label>
              <input
                name="plateNumber"
                type="text"
                required
                placeholder="AA-3-B4512"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Vehicle Model *
              </label>
              <input
                name="model"
                type="text"
                required
                placeholder="Isuzu FSR / SinoTruck"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
              Max Cargo Capacity (kg)
            </label>
            <input
              name="capacityKg"
              type="number"
              defaultValue={5000}
              min={100}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={vehicleLoading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 py-2.5 text-xs font-semibold text-white transition mt-2"
          >
            {vehicleLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Adding Vehicle...
              </>
            ) : (
              "Add Vehicle to Fleet"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
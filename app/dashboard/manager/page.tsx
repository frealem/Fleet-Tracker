// app/dashboard/manager/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { Tenant } from "@/app/models/tenant";
import { User } from "@/app/models/user";
import { Order } from "@/app/models/bookDispatch";
import { Vehicle } from "@/app/models/vehicle";
import AssignOrderForm from "@/components/assignOrderForm";
import FleetRegistrationForms from "@/components/fleetRegistrationForms";
import { completeOrderAction } from "@/app/actions/managerDispatchAction";
import mongoose from "mongoose";
import { endTripAction } from "@/app/actions/tripLifecycleAction";
import { LogoutButton } from "@/components/logoutButton";

export const dynamic = "force-dynamic";

export default async function ManagerDispatchHubPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MANAGER" || !session.user.tenantId) {
    redirect("/login");
  }

  await connectToDatabase();
  const tenantObjectId = new mongoose.Types.ObjectId(session.user.tenantId);

  const tenant = (await Tenant.findById(tenantObjectId).lean()) as any;
  if (!tenant) {
    return (
      <div className="p-8 text-center text-red-400 font-semibold">
        Company profile not found for this manager account.
      </div>
    );
  }

  const companyDrivers = await User.find({
    tenantId: tenantObjectId,
    role: "DRIVER",
  })
    .select("_id full_name phone")
    .lean();

  const availableVehicles = await Vehicle.find({
    tenantId: tenantObjectId,
    status: "IDLE",
  })
    .select("_id plateNumber model")
    .lean();

  const pendingOrders = await Order.find({
    tenantId: tenantObjectId,
    status: "PENDING",
  })
    .populate("customerId", "full_name phone email")
    .sort({ createdAt: -1 })
    .lean();

  const activeOrders = await Order.find({
    tenantId: tenantObjectId,
    status: { $in: ["DISPATCHED", "IN_TRANSIT", "DELIVERED"] },
  })
    .populate("customerId", "full_name phone")
    .populate("assignedDriverId", "full_name phone") // <-- Updated field name
    .populate("vehicleId", "plateNumber model")
    .sort({ updatedAt: -1 })
    .limit(15)
    .lean();

  const serializedDrivers = companyDrivers.map((d: any) => ({
    _id: d._id.toString(),
    fullName: d.full_name || "Driver",
    phone: d.phone || "N/A",
  }));

  const serializedVehicles = availableVehicles.map((v: any) => ({
    _id: v._id.toString(),
    plateNumber: v.plateNumber || "N/A",
    model: v.model || "Truck",
  }));

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="border-b border-slate-800 pb-5 flex flex-wrap justify-between items-center gap-4">
          <div>
            <div>
    <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
      {tenant?.companyName || "Company Fleet"} • {tenant?.subdomain || ""} • Manager Dispatch Hub  
    </span>
    <h1 className="text-2xl md:text-3xl font-bold text-white mt-1">
      Welcome, {session.user.name || "Manager"}
    </h1>
  </div>

  <div className="flex items-center gap-3 py-3">
    <span className="text-xs text-slate-400 hidden sm:inline">
      {session.user.email}
    </span>
    <LogoutButton />
  </div>
            <p className="text-sm text-slate-400 mt-1">
              Manage fleet resources, accept incoming bookings, and dispatch drivers
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5">
              <span className="text-slate-400 block">Pending Requests</span>
              <span className="text-lg font-bold text-amber-400">{pendingOrders.length}</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5">
              <span className="text-slate-400 block">Company Drivers</span>
              <span className="text-lg font-bold text-emerald-400">{serializedDrivers.length}</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5">
              <span className="text-slate-400 block">Idle Vehicles</span>
              <span className="text-lg font-bold text-blue-400">{serializedVehicles.length}</span>
            </div>
          </div>
        </header>

        {/* Fleet Onboarding Section (Add Drivers & Vehicles) */}
        <section>
          <FleetRegistrationForms />
        </section>

        {/* Main Two-Column Dispatch Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Incoming Customer Orders (PENDING) */}
          <section className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h2 className="text-lg font-semibold text-amber-400">
              Incoming Booking Requests ({pendingOrders.length})
            </h2>

            {pendingOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center">
                <p className="text-slate-400 text-sm">No pending customer orders for {tenant.companyName}.</p>
                <p className="text-slate-500 text-xs mt-1">
                  New bookings submitted by customers selecting your company will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingOrders.map((order: any) => (
                  <AssignOrderForm
                    key={order._id.toString()}
                    order={{
                      _id: order._id.toString(),
                      origin: order.origin,
                      destination: order.destination,
                      cargoDetails: order.cargoDetails,
                      customerName: order.customerId?.full_name || "Customer",
                      customerPhone: order.customerId?.phone || "N/A",
                      createdAt: order.createdAt?.toISOString() || "",
                    }}
                    drivers={serializedDrivers}
                    vehicles={serializedVehicles}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Right Column: Active & Completed Dispatches */}
          <section className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
            <h2 className="text-lg font-semibold text-emerald-400">
              Active & Recent Dispatches ({activeOrders.length})
            </h2>

            {activeOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center">
                <p className="text-slate-400 text-sm">No active dispatches yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeOrders.map((order: any) => {
                    const driverName = order.assignedDriverId?.full_name || "Unassigned";
                 
                  const vehicleDetails = order.vehicleId
                    ? `${order.vehicleId.model} (${order.vehicleId.plateNumber})`
                    : "No Vehicle Assigned";

                  return (
                    <div
                      key={order._id.toString()}
                      className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row justify-between sm:items-center gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono bg-emerald-950 border border-emerald-800 text-emerald-300 px-2 py-0.5 rounded">
                            #{order._id.toString().slice(-6).toUpperCase()}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                              order.status === "DELIVERED"
                                ? "bg-slate-800 text-slate-300"
                                : "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>

                        <p className="text-sm font-medium text-slate-200 pt-1">
                          {order.origin} &rarr; {order.destination}
                        </p>

                        <p className="text-xs text-slate-400">
                          Driver: <span className="text-slate-200">{driverName}</span> • {vehicleDetails}
                        </p>
                        <p className="text-xs text-slate-500">
                          Client: {order.customerId?.full_name || "Customer"} ({order.customerId?.phone || "N/A"})
                        </p>
                      </div>

                      {order.status !== "DELIVERED" && (
  <form
    action={async () => {
      'use server';
      await endTripAction(order._id.toString());
    }}
  >
    <button
      type="submit"
      className="rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition"
    >
      End Trip (Mark Delivered)
    </button>
  </form>
)}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      
      </div>
    </main>
  );
}
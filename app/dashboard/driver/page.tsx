// app/dashboard/driver/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import { Tenant } from "@/app/models/tenant";
import "@/app/models/vehicle";
import "@/app/models/user";
import LiveTrackingMap from "@/components/liveTrackingMap";
import mongoose from "mongoose";
import { startTripAction } from "@/app/actions/tripLifecycleAction";
import { LogoutButton } from "@/components/logoutButton";

export const dynamic = "force-dynamic";

export default async function DriverDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "DRIVER" || !session.user.id) {
    redirect("/login");
  }

  await connectToDatabase();
  const driverObjectId = new mongoose.Types.ObjectId(session.user.id);

  const tenant = session.user.tenantId
    ? ((await Tenant.findById(session.user.tenantId).lean()) as any)
    : null;

  const assignedOrders = await Order.find({
    assignedDriverId: driverObjectId,
    status: { $in: ["DISPATCHED", "IN_TRANSIT", "DELIVERED"] },
  })
    .populate("customerId", "full_name phone")
    .populate("vehicleId", "plateNumber model")
    .sort({ updatedAt: -1 })
    .lean();

  const activeTrips = assignedOrders.filter((o: any) => o.status !== "DELIVERED");
  const completedTrips = assignedOrders.filter((o: any) => o.status === "DELIVERED");

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Driver Header */}
        <header className="border-b border-slate-800 pb-5 flex flex-wrap justify-between items-center gap-4">
             <div>
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                {tenant?.companyName || "Company Fleet"} • {tenant?.subdomain || ""} • Driver Trip Hub  
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-white mt-1">
                Welcome, {session.user.name || "Driver"}
              </h1>
            </div>
          
            <div className="flex items-center gap-3 py-3">
              <span className="text-xs text-slate-400 hidden sm:inline">
                {session.user.email}
              </span>
              <LogoutButton />
            </div>

          <div className="flex gap-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5">
              <span className="text-slate-400 block">Active Dispatches</span>
              <span className="text-lg font-bold text-blue-400">{activeTrips.length}</span>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5">
              <span className="text-slate-400 block">Completed</span>
              <span className="text-lg font-bold text-emerald-400">{completedTrips.length}</span>
            </div>
          </div>
        </header>

        {/* Active Dispatches with Geospatial Map */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-blue-400">
            Assigned Dispatches ({activeTrips.length})
          </h2>

          {activeTrips.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center">
              <p className="text-slate-400 text-sm">You have no active dispatches right now.</p>
              <p className="text-slate-500 text-xs mt-1">
                New trips assigned by your manager will appear here with route navigation.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {activeTrips.map((trip: any) => (
                <div
                  key={trip._id.toString()}
                  className="rounded-2xl border border-blue-500/30 bg-slate-900 p-6 shadow-xl space-y-5"
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono bg-blue-500/10 border border-blue-500/30 text-blue-400 px-2.5 py-1 rounded">
                        ORD-{trip._id.toString().slice(-6).toUpperCase()}
                      </span>
                      <span
                        className={`text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded ${
                          trip.status === "IN_TRANSIT"
                            ? "bg-blue-500/20 text-blue-300"
                            : "bg-amber-500/20 text-amber-300"
                        }`}
                      >
                        {trip.status.replace("_", " ")}
                      </span>
                    </div>

                    {trip.vehicleId && (
                      <span className="text-xs font-mono text-slate-300 bg-slate-800 px-2.5 py-1 rounded">
                        Truck: {trip.vehicleId.plateNumber} ({trip.vehicleId.model})
                      </span>
                    )}
                  </div>

                  {/* Interactive Geospatial Map (Shared with Customer) */}
                  <LiveTrackingMap
                    orderId={trip._id.toString()}
                    role="DRIVER"
                    status={trip.status}
                    originLabel={trip.origin}
                    destinationLabel={trip.destination}
                    originCoords={trip.originCoords || { lat: 8.9806, lng: 38.7578 }}
                    destinationCoords={trip.destinationCoords || { lat: 8.5414, lng: 39.2683 }}
                    driverLocation={
                      trip.driverLocation
                        ? {
                            lat: trip.driverLocation.lat,
                            lng: trip.driverLocation.lng,
                            updatedAt: trip.driverLocation.updatedAt?.toISOString(),
                          }
                        : null
                    }
                  />

                  {/* Customer & Cargo Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-1.5">
                      <p className="text-xs uppercase tracking-wider text-slate-500">Route</p>
                      <p className="text-slate-200">
                        <span className="text-emerald-400 font-semibold">Pickup:</span> {trip.origin}
                      </p>
                      <p className="text-slate-200">
                        <span className="text-amber-400 font-semibold">Dropoff:</span> {trip.destination}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-1.5">
                      <p className="text-xs uppercase tracking-wider text-slate-500">Client & Cargo</p>
                      <p className="text-slate-200">
                        {trip.customerId?.full_name || "Customer"} —{" "}
                        <a href={`tel:${trip.customerId?.phone}`} className="text-emerald-400 underline">
                          {trip.customerId?.phone || "N/A"}
                        </a>
                      </p>
                      <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                        Cargo: {trip.cargoDetails}
                      </p>
                    </div>
                  </div>

                  {/* Driver Trip Lifecycle Buttons */}
                {trip.status === "DISPATCHED" && (
  <form
    action={async () => {
      'use server';
      await startTripAction(trip._id.toString());
    }}
  >
    <button
      type="submit"
      className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-3 text-sm font-semibold text-white transition shadow-lg"
    >
      Start Trip & Broadcast Live GPS
    </button>
  </form>
)}

{trip.status === "IN_TRANSIT" && (
  <div className="rounded-xl border border-blue-500/30 bg-blue-950/30 p-3.5 text-center text-xs text-blue-300">
    Trip is <span className="font-bold">IN TRANSIT</span>. Live GPS is broadcasting to the customer and manager. Delivery will close once the customer or manager confirms receipt.
  </div>
)}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Completed History */}
        {completedTrips.length > 0 && (
          <section className="space-y-3 pt-4 border-t border-slate-800">
            <h2 className="text-base font-semibold text-slate-400">
              Completed Deliveries ({completedTrips.length})
            </h2>
            <div className="space-y-2.5">
              {completedTrips.map((trip: any) => (
                <div
                  key={trip._id.toString()}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 flex flex-wrap justify-between items-center gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono text-slate-400 mr-2">
                      ORD-{trip._id.toString().slice(-6).toUpperCase()}
                    </span>
                    <span className="text-slate-200 font-medium">
                      {trip.origin} &rarr; {trip.destination}
                    </span>
                  </div>
                  <span className="rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2.5 py-0.5 font-semibold">
                    DELIVERED
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
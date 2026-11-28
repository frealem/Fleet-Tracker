// app/dashboard/customer/track/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { Order } from "@/app/models/bookDispatch";
import "@/app/models/tenant";
import "@/app/models/vehicle";
import "@/app/models/user";
import LiveTrackingMap from "@/components/liveTrackingMap";
import Link from "next/link";
import mongoose from "mongoose";
import { endTripAction } from "@/app/actions/tripLifecycleAction";

export const dynamic = "force-dynamic";

export default async function CustomerTrackRoute() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "CUSTOMER" || !session.user.id) {
    redirect("/login");
  }

  await connectToDatabase();

  const orders = await Order.find({
    customerId: new mongoose.Types.ObjectId(session.user.id),
  })
    .populate("tenantId", "companyName contactEmail")
    .populate("assignedDriverId", "full_name phone")
    .populate("vehicleId", "plateNumber model")
    .sort({ createdAt: -1 })
    .lean();

  const getStepIndex = (status: string) => {
    if (status === "DELIVERED") return 4;
    if (status === "IN_TRANSIT") return 3;
    if (status === "DISPATCHED") return 2;
    return 1; // PENDING
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="border-b border-slate-800 pb-5 flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Live Shipment Tracking</h1>
            <p className="text-sm text-slate-400 mt-1">
              Real-time geospatial GPS tracking, assigned carriers, and driver contact details
            </p>
          </div>

          <Link
            href="/dashboard/customer"
            className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-white transition"
          >
            + Book New Shipment
          </Link>
        </header>

        {orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-3">
            <p className="text-slate-300 text-sm font-medium">You haven&apos;t booked any shipments yet.</p>
            <Link
              href="/dashboard/customer"
              className="inline-block rounded-lg bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-emerald-400 transition"
            >
              Browse Carriers & Book Freight
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order: any) => {
              const currentStep = getStepIndex(order.status);

              return (
                <div
                  key={order._id.toString()}
                  className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl space-y-6"
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-mono bg-slate-800 text-emerald-400 px-2.5 py-1 rounded">
                          ORD-{order._id.toString().slice(-6).toUpperCase()}
                        </span>
                        <span className="text-sm font-semibold text-white">
                          Carrier: {order.tenantId?.companyName || "Logistics Partner"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Booked on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                        order.status === "DELIVERED"
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                          : order.status === "IN_TRANSIT"
                          ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
                          : order.status === "DISPATCHED"
                          ? "bg-purple-500/10 border-purple-500/30 text-purple-400"
                          : "bg-amber-500/10 border-amber-500/30 text-amber-400"
                      }`}
                    >
                      {order.status.replace("_", " ")}
                    </span>
                  </div>

                  {/* 4-Stage Visual Progress Tracker */}
                  <div className="grid grid-cols-4 gap-2 text-xs">
                    <div className="space-y-1.5">
                      <div className={`h-2 rounded-full ${currentStep >= 1 ? "bg-emerald-500" : "bg-slate-800"}`} />
                      <p className={currentStep >= 1 ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                        1. Booked
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <div className={`h-2 rounded-full ${currentStep >= 2 ? "bg-purple-500" : "bg-slate-800"}`} />
                      <p className={currentStep >= 2 ? "text-purple-400 font-semibold" : "text-slate-500"}>
                        2. Dispatched
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <div className={`h-2 rounded-full ${currentStep >= 3 ? "bg-blue-500" : "bg-slate-800"}`} />
                      <p className={currentStep >= 3 ? "text-blue-400 font-semibold" : "text-slate-500"}>
                        3. In Transit
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <div className={`h-2 rounded-full ${currentStep >= 4 ? "bg-emerald-500" : "bg-slate-800"}`} />
                      <p className={currentStep >= 4 ? "text-emerald-400 font-semibold" : "text-slate-500"}>
                        4. Delivered
                      </p>
                    </div>
                  </div>

                  {/* Live Geospatial Map (Shown once dispatched) */}
                  {order.status !== "PENDING" && (
                    <LiveTrackingMap
                      orderId={order._id.toString()}
                      role="CUSTOMER"
                      status={order.status}
                      originLabel={order.origin}
                      destinationLabel={order.destination}
                      originCoords={order.originCoords || { lat: 8.9806, lng: 38.7578 }}
                      destinationCoords={order.destinationCoords || { lat: 8.5414, lng: 39.2683 }}
                      driverLocation={
                        order.driverLocation
                          ? {
                              lat: order.driverLocation.lat,
                              lng: order.driverLocation.lng,
                              updatedAt: order.driverLocation.updatedAt?.toISOString(),
                            }
                          : null
                      }
                    />
                  )}
                  

                  {/* Route & Assigned Driver Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-2">
                      <p className="uppercase tracking-wider text-slate-500 font-semibold">Shipment Route</p>
                      <p className="text-slate-200 text-sm">
                        <span className="text-slate-400">From:</span> {order.origin}
                      </p>
                      <p className="text-slate-200 text-sm">
                        <span className="text-slate-400">To:</span> {order.destination}
                      </p>
                      <p className="text-slate-400 pt-1 border-t border-slate-800">
                        Cargo: <span className="text-slate-200">{order.cargoDetails}</span>
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-950/70 p-4 border border-slate-800 space-y-2">
                      <p className="uppercase tracking-wider text-slate-500 font-semibold">Assigned Fleet & Driver</p>
                      {order.assignedDriverId ? (
                        <>
                          <p className="text-slate-200 text-sm">
                            <span className="text-slate-400">Driver:</span> {order.assignedDriverId.full_name}
                          </p>
                          <p className="text-slate-200 text-sm">
                            <span className="text-slate-400">Driver Phone:</span>{" "}
                            <a href={`tel:${order.assignedDriverId.phone}`} className="text-emerald-400 underline">
                              {order.assignedDriverId.phone}
                            </a>
                          </p>
                          {order.vehicleId && (
                            <p className="text-slate-300 pt-1 border-t border-slate-800">
                              Vehicle: {order.vehicleId.model} ({order.vehicleId.plateNumber})
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-slate-400 pt-2">
                          Awaiting driver assignment from {order.tenantId?.companyName || "the company"}.
                        </p>
                      )}
                    </div>
                  </div>
                  {order.status === "IN_TRANSIT" && (
  <form
    action={async () => {
      'use server';
      await endTripAction(order._id.toString());
    }}
    className="pt-2"
  >
    <button
      type="submit"
      className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-sm font-semibold text-white transition shadow-lg"
    >
      Confirm Cargo Received & End Trip
    </button>
  </form>
)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
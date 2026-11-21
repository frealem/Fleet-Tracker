// app/components/dashboard/ManagerDashboardView.tsx
"use client";

import { useState } from "react";
import { dispatchOrderAction } from "@/app/actions/manager";
import { Bell, Truck, CheckCircle2, Clock, AlertCircle, Loader2 } from "lucide-react";

export default function ManagerDashboardView({ 
    initialOrders, 
    initialNotifications, 
    user 
}: { 
    initialOrders: any[]; 
    initialNotifications: any[]; 
    user: any 
}) {
    const [orders, setOrders] = useState(initialOrders);
    const [notifications, setNotifications] = useState(initialNotifications);
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [actionMessage, setActionMessage] = useState<string | null>(null);

    const handleDispatch = async (orderId: string) => {
        setLoadingId(orderId);
        setActionMessage(null);

        try {
            const res = await dispatchOrderAction(orderId);
            setActionMessage(res.message);
            // Remove dispatched order from local UI state
            setOrders(prev => prev.filter(order => order._id !== orderId));
        } catch (error: any) {
            setActionMessage(error.message || "Failed to dispatch order.");
        } finally {
            setLoadingId(null);
        }
    };

    return (
        <div className="space-y-6">
            
            {/* Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                    <h1 className="text-2xl font-bold text-white">Manager Operations Center</h1>
                    <p className="text-sm text-slate-400">Tenant Administrator: {user?.full_name}</p>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2 text-sm text-slate-300">
                    <Bell className="h-4 w-4 text-emerald-400" />
                    <span>{notifications.length} Unread Notifications</span>
                </div>
            </div>

            {actionMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-400">
                    {actionMessage}
                </div>
            )}

            {/* Notification Alerts Section */}
            {notifications.length > 0 && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-xl">
                    <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-emerald-400" /> Live Feed Alerts
                    </h2>
                    <div className="space-y-3">
                        {notifications.map((note: any) => (
                            <div key={note._id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                                <p className="text-sm text-slate-300">{note.message}</p>
                                <span className="text-xs text-slate-500 font-mono">
                                    {new Date(note.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Pending Orders Review Table */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-xl">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-emerald-400" /> Pending Freight Bookings Awaiting Dispatch
                </h2>

                {orders.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
                        <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto mb-2 opacity-80" />
                        <p className="text-sm text-slate-400">All caught up! No pending dispatches require your review.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-800 text-xs font-semibold uppercase text-slate-400">
                                    <th className="pb-3 px-4">Customer</th>
                                    <th className="pb-3 px-4">Origin → Destination</th>
                                    <th className="pb-3 px-4">Cargo Details</th>
                                    <th className="pb-3 px-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60 text-sm">
                                {orders.map((order: any) => (
                                    <tr key={order._id} className="hover:bg-slate-950/40 transition-colors">
                                        <td className="py-4 px-4 font-medium text-white">
                                            {order.customerId?.full_name || "Unknown Client"}
                                        </td>
                                        <td className="py-4 px-4 text-slate-300 font-medium">
                                            {order.origin} <span className="text-emerald-400">→</span> {order.destination}
                                        </td>
                                        <td className="py-4 px-4 text-slate-400 max-w-xs truncate">
                                            {order.cargoDetails}
                                        </td>
                                        <td className="py-4 px-4 text-right">
                                            <button
                                                onClick={() => handleDispatch(order._id)}
                                                disabled={loadingId === order._id}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-emerald-500 disabled:opacity-50 transition-all"
                                            >
                                                {loadingId === order._id ? (
                                                    <>
                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                        Dispatching...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Truck className="h-3.5 w-3.5" />
                                                        Start Dispatch
                                                    </>
                                                )}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

        </div>
    );
}
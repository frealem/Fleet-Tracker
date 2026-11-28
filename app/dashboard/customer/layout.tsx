// app/dashboard/customer/layout.tsx
import { CustomerNav } from "@/components/customerNav";

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Welcome Banner Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 md:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
                Customer Portal
              </span>
            </div>
            
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Dashboard Overview
            </h1>
            
            <p className="text-slate-400 text-sm max-w-3xl leading-relaxed">
              Manage your freight dispatches, monitor real-time geospatial GPS tracking, and update your account details in one place. Need assistance? Contact your assigned company manager directly through the tracking view.
            </p>
          </div>
        </div>

        {/* Navigation Tabs (Client Component for Active State) */}
        <CustomerNav />

        {/* Main Child View */}
        <main className="transition-all">{children}</main>
      </div>
    </div>
  );
}
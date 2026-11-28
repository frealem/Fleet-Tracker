// components/customerNav.tsx
'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, PlusCircle, User } from "lucide-react";

export function CustomerNav() {
  const pathname = usePathname();

  const navItems = [
    { name: "Live Tracking", href: "/dashboard/customer/track", icon: MapPin },
    { name: "Book Dispatch", href: "/dashboard/customer/book", icon: PlusCircle },
    { name: "Account Settings", href: "/dashboard/customer/account", icon: User },
  ];

  return (
    <div className="flex items-center gap-2 border-b border-slate-800 pb-4 overflow-x-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
              isActive
                ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 border border-emerald-500/40"
                : "bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-slate-800"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
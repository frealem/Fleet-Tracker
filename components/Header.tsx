'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Truck, Menu, X, ArrowRight } from 'lucide-react';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data: session, status } = useSession();

  // Extract the first letter of the user's first name (fallback to email initial or 'U')
  const rawName = session?.user?.name || session?.user?.email || 'User';
  const firstLetter = rawName.trim().charAt(0).toUpperCase();

  // Route avatar click to the user's specific role dashboard
  const getDashboardHref = (role?: string) => {
    switch (role) {
      case 'SUPERADMIN':
        return '/dashboard/superadmin';
      case 'MANAGER':
        return '/dashboard/manager';
      case 'DRIVER':
        return '/dashboard/driver';
      default:
        return '/dashboard/customer';
    }
  };

  const dashboardHref = getDashboardHref((session?.user as any)?.role);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 group-hover:bg-emerald-500 transition-colors">
            <Truck className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            Fleet<span className="text-emerald-500">Pulse</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
          <Link href="#features" className="hover:text-emerald-400 transition-colors">
            Features
          </Link>
          <Link href="/dashboard/customer/track" className="hover:text-emerald-400 transition-colors">
            Live Tracking
          </Link>
          <Link href="/dashboard/customer/book" className="hover:text-emerald-400 transition-colors">
            Book Dispatch
          </Link>
        </nav>

        {/* Desktop Auth Area */}
        <div className="hidden md:flex items-center gap-4">
          {status === 'loading' ? (
            <div className="h-10 w-10 rounded-full bg-slate-800 animate-pulse" />
          ) : session?.user ? (
            <Link
              href={dashboardHref}
              title={`Go to Dashboard (${rawName})`}
              aria-label="User Dashboard"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-600/20 text-sm font-bold text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all shadow-md"
            >
              {firstLetter}
            </Link>
          ) : (
            <>
              <Link
                href="/register"
                className="text-sm font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Free Trial
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-emerald-500 active:scale-[0.98] transition-all"
              >
                <span>Login</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-slate-400 hover:text-white p-2"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-slate-950 px-6 py-6 space-y-4">
          <nav className="flex flex-col gap-4 text-base font-medium text-slate-300">
            <Link href="#features" onClick={() => setMobileMenuOpen(false)}>
              Features
            </Link>
            <Link href="/dashboard/customer/track" onClick={() => setMobileMenuOpen(false)}>
              Live Tracking
            </Link>
            <Link href="/dashboard/customer/book" onClick={() => setMobileMenuOpen(false)}>
              Book Dispatch
            </Link>
          </nav>

          <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
            {session?.user ? (
              <Link
                href={dashboardHref}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 py-1"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-600/20 text-sm font-bold text-emerald-400">
                  {firstLetter}
                </span>
                <span className="text-sm font-semibold text-slate-200">
                  Open Dashboard
                </span>
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center text-slate-300 font-semibold py-2"
                >
                  Free Trial
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center bg-emerald-600 text-white font-semibold py-2.5 rounded-lg"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
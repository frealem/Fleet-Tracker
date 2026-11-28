// app/global-error.tsx
'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-red-500/30 bg-slate-900 p-8 text-center space-y-5">
          <span className="text-xs font-mono uppercase tracking-widest text-red-400">
            Critical System Error
          </span>
          <h1 className="text-2xl font-bold text-white">
            FleetPulse Encountered an Error
          </h1>
          <p className="text-sm text-slate-400">
            {error.message || "Unable to render the root application shell."}
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-xs font-semibold text-white transition"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
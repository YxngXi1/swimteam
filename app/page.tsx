import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0b1f3b] to-[#4169E1] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white/95 rounded-3xl shadow-xl px-6 py-8 flex flex-col items-center gap-6">
        <header className="text-center space-y-2">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#4169E1]/80 uppercase">
            JFSS Swim Team
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Attendance Tracker
          </h1>
          <p className="text-sm text-slate-500">
            Quickly check or manage daily swim practice attendance.
          </p>
        </header>

        <div className="w-full flex flex-col gap-3">
          <Link
            href="/swimmer"
            className="w-full inline-flex items-center justify-center rounded-xl bg-[#4169E1] px-4 py-3 text-sm font-semibold text-white shadow-md active:scale-[0.98] transition-transform"
          >
            Swimmer Portal
          </Link>
          <Link
            href="/admin/attendance"
            className="w-full inline-flex items-center justify-center rounded-xl border border-[#4169E1]/60 px-4 py-3 text-sm font-semibold text-[#4169E1] bg-white hover:bg-[#4169E1]/5 active:scale-[0.98] transition"
          >
            Coach / Admin Portal
          </Link>
        </div>

        <p className="text-[11px] text-slate-400 text-center mt-1">
          Optimized for iPhone — simple, fast, and tap-friendly.
        </p>
      </div>
    </main>
  );
}
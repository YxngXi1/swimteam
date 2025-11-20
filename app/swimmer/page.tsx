'use client';

import { useState } from 'react';
import type { AttendanceRecord, Swimmer } from '@/types/attendance';

interface SwimmerAttendanceResponse {
  swimmer: Swimmer;
  records: AttendanceRecord[];
}

export default function SwimmerPage() {
  const [nameInput, setNameInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<SwimmerAttendanceResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const res = await fetch(
        `/api/swimmer/attendance?name=${encodeURIComponent(trimmed)}`,
        { cache: 'no-store' }
      );

      if (!res.ok) {
        const text = await res.text();
        if (res.status === 404) {
          setError('No swimmer found with that name.');
        } else {
          setError(text || 'Failed to load attendance.');
        }
        return;
      }

      const json = (await res.json()) as SwimmerAttendanceResponse;
      setData(json);
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#0b1f3b] to-[#4169E1] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white/95 rounded-3xl shadow-xl px-5 py-6">
        {/* Top area: title + description */}
        <h1 className="text-xl font-bold text-center text-slate-900 mb-1">
          Swim Team Attendance
        </h1>
        <p className="text-xs text-center text-slate-500 mb-5">
          Enter your name to see your practice history.
        </p>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col items-stretch gap-3 mb-4"
        >
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="e.g. Alex Chen"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-[#4169E1] focus:border-transparent transition"
          />
          <button
            type="submit"
            disabled={loading || !nameInput.trim()}
            className="w-full rounded-xl bg-[#4169E1] px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#3155c5] disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] transition"
          >
            {loading ? "Loading…" : "View attendance"}
          </button>
        </form>

        {error && (
          <p className="text-red-600 text-xs text-center mb-3">{error}</p>
        )}

        {/* Attendance view */}
        {data && (
          <section className="border border-slate-200 rounded-2xl p-4 bg-slate-50/80">
            <h2 className="text-sm font-semibold text-center text-slate-800 mb-2">
              Attendance for
              <br />
              <span className="mt-1 inline-block text-base tracking-[0.2em] uppercase text-[#4169E1]">
                {data.swimmer.name}
              </span>
            </h2>

            {data.records.length === 0 ? (
              <p className="text-center text-xs text-slate-500">
                No attendance records yet.
              </p>
            ) : (
              <ul className="mt-2 space-y-1 text-xs max-h-64 overflow-y-auto pr-1">
                {data.records.map((rec: any) => (
                  <li
                    key={rec.id}
                    className="flex items-center justify-between border-b border-slate-200 last:border-b-0 py-1.5"
                  >
                    <span className="font-medium text-slate-700">
                      {rec.date}
                    </span>
                    <span
                      className={[
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        rec.status === "Present"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          : rec.status === "Excused"
                          ? "bg-amber-50 text-amber-700 border border-amber-100"
                          : "bg-rose-50 text-rose-700 border border-rose-100",
                      ].join(" ")}
                    >
                      {rec.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {!data && !error && (
          <p className="mt-2 text-[11px] text-center text-slate-400">
            Pro tip: make sure you spell your name the same way your coach
            entered it.
          </p>
        )}
      </div>
    </main>
  );
}
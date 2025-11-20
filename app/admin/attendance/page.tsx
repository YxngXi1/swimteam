'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { AttendanceRecord, AttendanceStatus, Swimmer } from '@/types/attendance';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const STATUS_CYCLE: AttendanceStatus[] = ['P', 'U', 'E'];

export default function AdminAttendancePage() {
  const [swimmers, setSwimmers] = useState<Swimmer[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingDate, setAddingDate] = useState(false);

  // auth (client-side only, not persisted)
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Map: swimmerId -> record for selectedDate (kept for compatibility)
  const attendanceMap = useMemo(() => {
    const m = new Map<string, AttendanceRecord>();
    for (const r of attendance) {
      if (r.date === selectedDate) {
        m.set(r.swimmerId, r);
      }
    }
    return m;
  }, [attendance, selectedDate]);

  // Unexcused counts per swimmer (total)
  const unexcusedCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of attendance) {
      if (r.status === 'U') {
        counts.set(r.swimmerId, (counts.get(r.swimmerId) ?? 0) + 1);
      }
    }
    return counts;
  }, [attendance]);

  // Unique sorted dates present in attendance (columns)
  const dates = useMemo(() => {
    const s = Array.from(new Set(attendance.map((r) => r.date)));
    s.sort(); // ascending YYYY-MM-DD so newest is at the end (right-most)
    return s;
  }, [attendance]);

  // Map: date -> Map(swimmerId -> record) for quick lookup
  const recordsByDate = useMemo(() => {
    const m = new Map<string, Map<string, AttendanceRecord>>();
    for (const r of attendance) {
      if (!m.has(r.date)) m.set(r.date, new Map());
      m.get(r.date)!.set(r.swimmerId, r);
    }
    return m;
  }, [attendance]);

  // auto-scroll the horizontal container to the right so the most recent dates are visible
  useEffect(() => {
    if (!scrollRef.current) return;
    // small timeout to allow DOM/layout update
    const t = setTimeout(() => {
      const el = scrollRef.current!;
      el.scrollLeft = el.scrollWidth;
    }, 60);
    return () => clearTimeout(t);
  }, [dates.length]);

  // load initial data only after client auth
  useEffect(() => {
    if (!authed) return;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/admin/attendance/initial', {
          cache: 'no-store',
        });
        if (!res.ok) {
          console.error('failed to load initial', await res.text());
          return;
        }
        const data = await res.json();
        setSwimmers(data.swimmers);
        setAttendance(data.attendance);
      } finally {
        setLoading(false);
      }
    };

    load().catch(console.error);
  }, [authed]);

  const handleLogin = (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoginError(null);

    const EXPECTED = (process.env.NEXT_PUBLIC_ADMIN_PASSWORD as string) ?? 'admin';

    setLoggingIn(true);
    try {
      if (password === EXPECTED) {
        setAuthed(true);
        setPassword('');
        setLoginError(null);
      } else {
        setLoginError('Invalid password');
        setAuthed(false);
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAddDate = async () => {
    if (!selectedDate) return;
    if (!swimmers.length) {
      alert('No swimmers in database yet.');
      return;
    }

    setAddingDate(true);
    try {
      const res = await fetch('/api/admin/attendance/add-date', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: selectedDate }),
      });

      if (!res.ok) {
        console.error(await res.text());
        return;
      }

      const data = await res.json();
      setAttendance(data.attendance as AttendanceRecord[]);
    } finally {
      setAddingDate(false);
    }
  };

  const cycleStatus = (current: AttendanceStatus | undefined): AttendanceStatus => {
    if (!current) return 'P';
    const idx = STATUS_CYCLE.indexOf(current);
    const nextIdx = (idx + 1) % STATUS_CYCLE.length;
    return STATUS_CYCLE[nextIdx];
  };

  // toggle for a specific swimmer + date (was previously using selectedDate only)
  const handleToggleStatus = async (swimmerId: string, date: string) => {
    const existing = recordsByDate.get(date)?.get(swimmerId);
    const nextStatus = cycleStatus(existing?.status);

    const res = await fetch('/api/admin/attendance/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        swimmerId,
        date,
        status: nextStatus,
      }),
    });

    if (!res.ok) {
      console.error(await res.text());
      return;
    }

    const data = await res.json();
    const updated = data.record as AttendanceRecord;

    setAttendance((prev) => {
      // replace existing record if present, otherwise add
      const idx = prev.findIndex((r) => r.id === updated.id);
      if (idx === -1) return [...prev, updated];

      const copy = [...prev];
      copy[idx] = updated;
      return copy;
    });
  };

  if (!authed) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-[#071833] to-[#2356d6] flex items-center justify-center px-4 py-8 w-screen">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl px-6 py-6 ring-1 ring-slate-100">
          <h2 className="text-lg font-bold mb-3 text-slate-900">Captain / Coach Login</h2>
          <form onSubmit={handleLogin} className="space-y-3">
            <label className="block text-sm text-slate-700">
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-[#2356d6] focus:border-transparent transition"
              />
            </label>
            {loginError && <p className="text-rose-600 text-sm">{loginError}</p>}
            <div className="flex items-center justify-between">
              <button
                type="submit"
                disabled={loggingIn}
                className="rounded-xl bg-[#2356d6] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md hover:bg-[#1d47b3] disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] transition"
              >
                {loggingIn ? 'Signing in…' : 'Sign in'}
              </button>
            </div>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="w-screen min-h-screen bg-gradient-to-b from-[#071833] to-[#2356d6] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md sm:max-w-3xl bg-white/95 rounded-3xl shadow-xl px-4 sm:px-6 py-5 sm:py-6">
        <header className="mb-5 text-center sm:text-left">
          <p className="text-[11px] font-semibold tracking-[0.25em] text-[#2356d6]/80 uppercase">
            Coach Dashboard
          </p>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Attendance Tracker – Captain View
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Select a date and tap each swimmer to cycle their status.
          </p>
        </header>

        {/* Date + Add button */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
          <label className="flex flex-col sm:flex-row sm:items-center gap-2 text-sm">
            <span className="font-medium text-slate-700">Date</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 text-slate-900 px-3 py-2 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-[#2356d6] focus:border-transparent transition"
            />
          </label>

          <button
            onClick={handleAddDate}
            disabled={addingDate || !selectedDate}
            className="inline-flex justify-center items-center rounded-xl bg-[#2356d6] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-md hover:bg-[#1d47b3] disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] transition"
          >
            {addingDate ? 'Adding…' : 'Add this date for all swimmers'}
          </button>
        </div>

        {/* Table / List with per-date columns + total */}
        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : (
          <div
            ref={scrollRef}
            className="mt-2 rounded-2xl border border-slate-200 bg-slate-50/80 overflow-x-auto overflow-y-hidden touch-pan-x"
            style={{ WebkitOverflowScrolling: 'touch' }}
            aria-label="attendance-scroll"
          >
            <table className="min-w-full text-xs sm:text-sm border-collapse table-fixed">
              <thead>
                <tr className="border-b border-slate-200 bg-white/80">
                  <th className="text-left py-2.5 px-3 font-semibold text-slate-700 sticky left-0 z-20 bg-white/95">Swimmer</th>

                  {/* dynamic date columns */}
                  {dates.map((d) => (
                    <th
                      key={d}
                      className="text-center py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap"
                    >
                      {d}
                    </th>
                  ))}

                  <th className="text-center py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">Total Present</th>
                  <th className="text-center py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap"># Unexcused</th>
                </tr>
              </thead>
              <tbody>
                {swimmers.map((swimmer) => {
                  // compute total present across all dates
                  const totalPresent = dates.reduce((acc, d) => {
                    const s = recordsByDate.get(d)?.get(swimmer.id)?.status;
                    return acc + (s === 'P' ? 1 : 0);
                  }, 0);

                  const unexcused = unexcusedCounts.get(swimmer.id) ?? 0;

                  return (
                    <tr key={swimmer.id} className="border-b border-slate-200">
                      <td className="py-2 px-3 pr-4 text-slate-800 truncate sticky left-0 z-10 bg-white/95">{swimmer.name}</td>

                      {/* render a small status button for each date */}
                      {dates.map((d) => {
                        const rec = recordsByDate.get(d)?.get(swimmer.id);
                        const status = rec?.status ?? '';
                        const statusClasses =
                          status === 'P'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : status === 'E'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : status === 'U'
                            ? 'bg-rose-50 text-rose-700 border-rose-100'
                            : 'bg-white text-slate-600 border-slate-200';

                        return (
                          <td key={d} className="py-2 px-2 text-center">
                            <button
                              onClick={() => handleToggleStatus(swimmer.id, d)}
                              className={[
                                'w-8 h-8 rounded-full border inline-flex items-center justify-center text-[11px] font-semibold shadow-sm active:scale-[0.97] transition',
                                statusClasses,
                              ].join(' ')}
                              aria-label={`toggle-${swimmer.name}-${d}`}
                            >
                              {status}
                            </button>
                          </td>
                        );
                      })}

                      <td className="py-2 px-3 text-center text-slate-700 font-semibold">{totalPresent}</td>
                      <td className="py-2 px-3 text-center text-slate-700">{unexcused}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-3 text-[11px] text-slate-400 text-center sm:text-right">
          Designed for quick thumb-tapping on iPhone.
        </p>
      </div>
    </main>
  );
}
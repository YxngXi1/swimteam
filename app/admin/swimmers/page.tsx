'use client';

import { useEffect, useState } from 'react';
import type { Swimmer } from '@/types/attendance';

export default function AdminSwimmersPage() {
  const [swimmers, setSwimmers] = useState<Swimmer[]>([]);
  const [nameInput, setNameInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadSwimmers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/swimmers', { cache: 'no-store' });
      if (!res.ok) {
        setError(await res.text());
        return;
      }
      const data = await res.json();
      setSwimmers(data.swimmers as Swimmer[]);
    } catch (err) {
      console.error(err);
      setError('Failed to load swimmers.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSwimmers().catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/admin/swimmers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });

      if (!res.ok) {
        const text = await res.text();
        setError(text || 'Failed to add swimmer.');
        return;
      }

      const data = await res.json();
      const swimmer = data.swimmer as Swimmer;
      setSwimmers((prev) => [...prev, swimmer].sort((a, b) => a.name.localeCompare(b.name)));
      setNameInput('');
      setSuccessMsg(`Added ${swimmer.name}`);
    } catch (err) {
      console.error(err);
      setError('Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="w-screen min-h-screen bg-gradient-to-b from-[#0b1f3b] to-[#4169E1] flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white/95 rounded-3xl shadow-xl px-5 py-6">
        <header className="text-center mb-5 space-y-1">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#4169E1]/80 uppercase">
            Coach Dashboard
          </p>
          <h1 className="text-xl font-bold text-slate-900">
            Manage Swimmers
          </h1>
          <p className="text-xs text-slate-500">
            Add swimmers so they can view their own attendance.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 mb-4">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-700">
              New swimmer name
            </span>
            <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="e.g. Alex Chen"
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none focus:bg-white focus:ring-2 focus:ring-[#4169E1] focus:border-transparent transition"
            />
          </label>
          <button
            type="submit"
            disabled={submitting || !nameInput.trim()}
            className="w-full rounded-xl bg-[#4169E1] px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#3155c5] disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98] transition"
          >
            {submitting ? "Adding…" : "Add swimmer"}
          </button>
        </form>

        {error && (
          <p className="text-red-600 text-xs mb-2 text-center">{error}</p>
        )}
        {successMsg && (
          <p className="text-emerald-600 text-xs mb-2 text-center">
            {successMsg}
          </p>
        )}

        <section className="border border-slate-200 rounded-2xl p-4 bg-slate-50/80">
          <h2 className="text-sm font-semibold mb-2 text-slate-800 flex justify-between items-center">
            Current swimmers
            {/* You can wire this later */}
            <span className="text-[11px] font-normal text-slate-500">
              {loading ? "Syncing…" : `${swimmers.length} total`}
            </span>
          </h2>

          {loading ? (
            <p className="text-xs text-slate-500">Loading…</p>
          ) : swimmers.length === 0 ? (
            <p className="text-xs text-slate-500">
              No swimmers yet. Add your first swimmer above.
            </p>
          ) : (
            <ul className="text-xs space-y-1 max-h-56 overflow-y-auto pr-1">
              {swimmers.map((s: any) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between border-b border-slate-200 last:border-b-0 py-1.5"
                >
                  <span className="font-medium text-slate-700 truncate">
                    {s.name}
                  </span>
                  {/* Placeholder chip if you later want lanes/levels */}
                  {/* <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                    Lane 2
                  </span> */}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
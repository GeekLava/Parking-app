'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, Session } from '@/lib/api';
import { useAuth } from '@/lib/auth';

function fmtMoney(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function timeRemaining(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'Expired';
  const m = Math.floor(ms / 60000);
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return h > 0 ? `${h}h ${mm}m` : `${mm}m`;
}

export default function ActiveSessions() {
  const { token } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [, force] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  async function refresh() {
    if (!token) return;
    try {
      const { sessions } = await api.activeSessions(token);
      setSessions(sessions);
    } catch (e: any) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    refresh();
    const t = setInterval(() => force((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, [token]);

  async function extend(id: number) {
    if (!token) return;
    await api.extendSession(token, id, 30);
    refresh();
  }
  async function stop(id: number) {
    if (!token) return;
    await api.stopSession(token, id);
    refresh();
  }

  return (
    <div>
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Active sessions</h2>
        <Link href="/account/start" className="bg-brand-500 hover:bg-brand-600 text-white text-sm rounded-md px-3 py-2 font-medium">
          Start a session
        </Link>
      </div>
      {err && <div className="mt-4 text-sm text-red-600">{err}</div>}
      {sessions.length === 0 && (
        <div className="mt-8 border border-dashed border-gray-200 rounded-xl p-10 text-center text-ink-500">
          No active sessions. Tap “Start a session” to park.
        </div>
      )}
      <div className="mt-6 space-y-4">
        {sessions.map((s) => (
          <div key={s.id} className="border border-gray-100 rounded-xl p-5 flex items-center justify-between">
            <div>
              <div className="font-semibold">Zone {s.zone_number} · {s.zone_name}</div>
              <div className="text-sm text-ink-500">
                {s.plate}{s.plate_state ? ` (${s.plate_state})` : ''} · {fmtMoney(s.total_cents)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-semibold">{timeRemaining(s.expires_at)}</div>
              <div className="mt-2 flex gap-2">
                <button onClick={() => extend(s.id)} className="text-sm border border-brand-500 text-brand-600 rounded-md px-3 py-1">+30 min</button>
                <button onClick={() => stop(s.id)} className="text-sm bg-gray-100 text-ink-700 rounded-md px-3 py-1">Stop</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

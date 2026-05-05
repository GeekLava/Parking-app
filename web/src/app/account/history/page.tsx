'use client';
import { useEffect, useState } from 'react';
import { api, Session } from '@/lib/api';
import { useAuth } from '@/lib/auth';

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString();
}

export default function HistoryPage() {
  const { token } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    api.history(token).then(({ sessions }) => setSessions(sessions)).catch((e) => setErr(e.message));
  }, [token]);

  return (
    <div>
      <h2 className="text-lg font-semibold">Recent sessions</h2>
      {err && <div className="mt-4 text-sm text-red-600">{err}</div>}
      <div className="mt-6 divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
        {sessions.map((s) => (
          <div key={s.id} className="grid grid-cols-[1fr_auto] gap-3 p-4">
            <div>
              <div className="font-medium">Zone {s.zone_number} · {s.zone_name}</div>
              <div className="text-sm text-ink-500">
                {s.plate} · {fmtDate(s.started_at)} → {fmtDate(s.stopped_at || s.expires_at)}
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">${(s.total_cents / 100).toFixed(2)}</div>
              <div className="text-xs text-ink-500 uppercase tracking-wide">{s.status}</div>
            </div>
          </div>
        ))}
        {sessions.length === 0 && (
          <div className="p-10 text-center text-ink-500 text-sm">No sessions yet.</div>
        )}
      </div>
    </div>
  );
}

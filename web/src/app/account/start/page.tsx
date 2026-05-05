'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, Vehicle, Zone } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function StartSession() {
  const router = useRouter();
  const { token } = useAuth();
  const [zoneNumber, setZoneNumber] = useState('1234');
  const [zone, setZone] = useState<Zone | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState<number | null>(null);
  const [minutes, setMinutes] = useState(60);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    api.vehicles(token).then(({ vehicles }) => {
      setVehicles(vehicles);
      const def = vehicles.find((v) => v.is_default) || vehicles[0];
      if (def) setVehicleId(def.id);
    });
  }, [token]);

  async function lookupZone() {
    setErr(null);
    setZone(null);
    try {
      const { zone } = await api.zone(zoneNumber.trim());
      setZone(zone);
    } catch (e: any) {
      setErr(e.message);
    }
  }

  async function start() {
    if (!token || !zone || !vehicleId) return;
    setBusy(true);
    setErr(null);
    try {
      await api.startSession(token, { zone_number: zone.zone_number, vehicle_id: vehicleId, minutes });
      router.push('/account');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  const cost = zone ? Math.round((zone.hourly_rate_cents * minutes) / 60) : 0;

  return (
    <div className="max-w-md">
      <h2 className="text-lg font-semibold">Start a parking session</h2>

      <label className="block text-sm font-medium mt-6 mb-1">Zone number</label>
      <div className="flex gap-2">
        <input
          value={zoneNumber}
          onChange={(e) => setZoneNumber(e.target.value)}
          className="flex-1 border border-gray-200 rounded-md px-3 py-2"
          placeholder="e.g. 1234"
        />
        <button onClick={lookupZone} className="bg-ink-900 text-white rounded-md px-4 py-2 text-sm">Find</button>
      </div>

      {zone && (
        <div className="mt-4 border border-gray-100 rounded-xl p-4">
          <div className="font-semibold">Zone {zone.zone_number} · {zone.name}</div>
          <div className="text-sm text-ink-500">{zone.address} · {zone.city}</div>
          <div className="text-sm text-ink-500 mt-1">
            ${(zone.hourly_rate_cents / 100).toFixed(2)} / hour · max {zone.max_minutes} min
          </div>
          {zone.enforcement_hours && <div className="text-xs text-ink-500 mt-1">Enforced: {zone.enforcement_hours}</div>}
        </div>
      )}

      <label className="block text-sm font-medium mt-6 mb-1">Vehicle</label>
      <select
        value={vehicleId ?? ''}
        onChange={(e) => setVehicleId(Number(e.target.value))}
        className="w-full border border-gray-200 rounded-md px-3 py-2"
      >
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {v.plate}{v.state ? ` (${v.state})` : ''}{v.nickname ? ` · ${v.nickname}` : ''}
          </option>
        ))}
      </select>

      <label className="block text-sm font-medium mt-6 mb-1">
        Duration: <span className="text-brand-600">{minutes} min</span>
      </label>
      <input
        type="range"
        min={15}
        max={zone?.max_minutes ?? 240}
        step={15}
        value={minutes}
        onChange={(e) => setMinutes(Number(e.target.value))}
        className="w-full"
      />

      {zone && (
        <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-ink-500 text-sm">Total</span>
          <span className="text-xl font-semibold">${(cost / 100).toFixed(2)}</span>
        </div>
      )}

      {err && <div className="mt-4 text-sm text-red-600">{err}</div>}

      <button
        disabled={!zone || !vehicleId || busy}
        onClick={start}
        className="mt-6 w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-medium rounded-md py-3"
      >
        {busy ? 'Starting…' : 'Start session'}
      </button>
    </div>
  );
}

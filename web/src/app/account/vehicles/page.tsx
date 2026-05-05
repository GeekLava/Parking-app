'use client';
import { useEffect, useState } from 'react';
import { api, Vehicle } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function VehiclesPage() {
  const { token } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ plate: '', state: '', nickname: '', make: '', model: '', color: '' });
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    if (!token) return;
    const { vehicles } = await api.vehicles(token);
    setVehicles(vehicles);
  }
  useEffect(() => { load(); }, [token]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setErr(null);
    try {
      await api.addVehicle(token, form);
      setForm({ plate: '', state: '', nickname: '', make: '', model: '', color: '' });
      setAdding(false);
      load();
    } catch (e: any) { setErr(e.message); }
  }

  async function remove(id: number) {
    if (!token) return;
    await api.deleteVehicle(token, id);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Vehicles</h2>
        <button onClick={() => setAdding((v) => !v)} className="text-sm bg-ink-900 text-white rounded-md px-3 py-2">
          {adding ? 'Cancel' : 'Add vehicle'}
        </button>
      </div>

      {adding && (
        <form onSubmit={add} className="mt-6 grid grid-cols-2 gap-3 border border-gray-100 rounded-xl p-4">
          <input required placeholder="Plate" value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
          <input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
          <input placeholder="Nickname" value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
          <input placeholder="Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
          <input placeholder="Make" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
          <input placeholder="Model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
          <button className="col-span-2 bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-md py-2">Save</button>
          {err && <div className="col-span-2 text-sm text-red-600">{err}</div>}
        </form>
      )}

      <div className="mt-6 divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
        {vehicles.map((v) => (
          <div key={v.id} className="p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">{v.plate}{v.state ? ` (${v.state})` : ''}</div>
              <div className="text-sm text-ink-500">
                {[v.color, v.make, v.model].filter(Boolean).join(' ')}
                {v.nickname ? ` · ${v.nickname}` : ''}
                {v.is_default ? ' · Default' : ''}
              </div>
            </div>
            <button onClick={() => remove(v.id)} className="text-sm text-red-600 hover:underline">Remove</button>
          </div>
        ))}
        {vehicles.length === 0 && (
          <div className="p-10 text-center text-ink-500 text-sm">No vehicles yet.</div>
        )}
      </div>
    </div>
  );
}

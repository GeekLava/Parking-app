'use client';
import { useEffect, useState } from 'react';
import { api, PaymentMethod } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function PaymentMethodsPage() {
  const { token } = useAuth();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ number: '', exp_month: '', exp_year: '', cvc: '', is_default: true });
  const [err, setErr] = useState<string | null>(null);

  async function load() {
    if (!token) return;
    const { payment_methods } = await api.paymentMethods(token);
    setMethods(payment_methods);
  }
  useEffect(() => { load(); }, [token]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setErr(null);
    try {
      await api.addPaymentMethod(token, {
        number: form.number.replace(/\s+/g, ''),
        exp_month: Number(form.exp_month),
        exp_year: Number(form.exp_year),
        cvc: form.cvc,
        is_default: form.is_default,
      });
      setForm({ number: '', exp_month: '', exp_year: '', cvc: '', is_default: true });
      setAdding(false);
      load();
    } catch (e: any) { setErr(e.message); }
  }

  async function remove(id: number) {
    if (!token) return;
    await api.deletePaymentMethod(token, id);
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Payment methods</h2>
        <button onClick={() => setAdding((v) => !v)} className="text-sm bg-ink-900 text-white rounded-md px-3 py-2">
          {adding ? 'Cancel' : 'Add card'}
        </button>
      </div>

      {adding && (
        <form onSubmit={add} className="mt-6 border border-gray-100 rounded-xl p-4 space-y-3">
          <input required placeholder="Card number" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} className="w-full border border-gray-200 rounded-md px-3 py-2" />
          <div className="grid grid-cols-3 gap-3">
            <input required placeholder="MM" value={form.exp_month} onChange={(e) => setForm({ ...form, exp_month: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
            <input required placeholder="YYYY" value={form.exp_year} onChange={(e) => setForm({ ...form, exp_year: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
            <input required placeholder="CVC" value={form.cvc} onChange={(e) => setForm({ ...form, cvc: e.target.value })} className="border border-gray-200 rounded-md px-3 py-2" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked })} />
            Set as default
          </label>
          <p className="text-xs text-ink-500">No real charges. Try 4242 4242 4242 4242.</p>
          <button className="w-full bg-brand-500 hover:bg-brand-600 text-white font-medium rounded-md py-2">Save card</button>
          {err && <div className="text-sm text-red-600">{err}</div>}
        </form>
      )}

      <div className="mt-6 divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
        {methods.map((m) => (
          <div key={m.id} className="p-4 flex items-center justify-between">
            <div>
              <div className="font-medium">{m.brand} •••• {m.last4}</div>
              <div className="text-sm text-ink-500">
                Expires {String(m.exp_month).padStart(2, '0')}/{m.exp_year}
                {m.is_default ? ' · Default' : ''}
              </div>
            </div>
            <button onClick={() => remove(m.id)} className="text-sm text-red-600 hover:underline">Remove</button>
          </div>
        ))}
        {methods.length === 0 && (
          <div className="p-10 text-center text-ink-500 text-sm">No payment methods yet.</div>
        )}
      </div>
    </div>
  );
}

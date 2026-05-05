'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function SignupPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', phone: '' });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function update<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      const { token, user } = await api.signup(form);
      setSession(token, user);
      router.push('/account');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-sm mx-auto px-6 py-16">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <input required placeholder="First name" value={form.first_name} onChange={(e) => update('first_name', e.target.value)} className="border border-gray-200 rounded-md px-3 py-2" />
          <input required placeholder="Last name" value={form.last_name} onChange={(e) => update('last_name', e.target.value)} className="border border-gray-200 rounded-md px-3 py-2" />
        </div>
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} className="w-full border border-gray-200 rounded-md px-3 py-2" />
        <input placeholder="Mobile (optional)" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="w-full border border-gray-200 rounded-md px-3 py-2" />
        <input required type="password" placeholder="Password (8+ chars)" value={form.password} onChange={(e) => update('password', e.target.value)} className="w-full border border-gray-200 rounded-md px-3 py-2" />
        {err && <div className="text-sm text-red-600">{err}</div>}
        <button disabled={busy} className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-medium rounded-md py-2">
          {busy ? 'Creating…' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-sm text-ink-500">
        Already have an account? <Link href="/login" className="text-brand-600 underline">Sign in</Link>
      </p>
    </div>
  );
}

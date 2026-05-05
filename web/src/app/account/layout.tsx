'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth, useRequireAuth } from '@/lib/auth';

const tabs = [
  { href: '/account', label: 'Active' },
  { href: '/account/history', label: 'History' },
  { href: '/account/vehicles', label: 'Vehicles' },
  { href: '/account/payment-methods', label: 'Payment' },
  { href: '/account/profile', label: 'Profile' },
];

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const auth = useRequireAuth();
  const { signOut } = useAuth();
  const pathname = usePathname();
  if (auth.loading || !auth.token) return null;

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Hi, {auth.user?.first_name}</h1>
        <button onClick={signOut} className="text-sm text-ink-500 hover:text-brand-600">Sign out</button>
      </div>
      <nav className="mt-6 flex gap-6 border-b border-gray-100 overflow-x-auto">
        {tabs.map((t) => {
          const active = pathname === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`py-3 text-sm font-medium border-b-2 ${active ? 'text-brand-600 border-brand-500' : 'text-ink-500 border-transparent hover:text-ink-900'}`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-8">{children}</div>
    </div>
  );
}

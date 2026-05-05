'use client';
import { useAuth } from '@/lib/auth';

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="max-w-md">
      <h2 className="text-lg font-semibold">Profile</h2>
      <dl className="mt-6 divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
        <div className="grid grid-cols-2 p-4 text-sm">
          <dt className="text-ink-500">Name</dt>
          <dd className="font-medium">{user.first_name} {user.last_name}</dd>
        </div>
        <div className="grid grid-cols-2 p-4 text-sm">
          <dt className="text-ink-500">Email</dt>
          <dd className="font-medium">{user.email}</dd>
        </div>
        <div className="grid grid-cols-2 p-4 text-sm">
          <dt className="text-ink-500">Phone</dt>
          <dd className="font-medium">{user.phone || '—'}</dd>
        </div>
      </dl>
    </div>
  );
}

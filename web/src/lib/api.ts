const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export type Zone = {
  id: number;
  zone_number: string;
  name: string;
  city: string;
  address: string | null;
  lat: number;
  lng: number;
  hourly_rate_cents: number;
  max_minutes: number;
  enforcement_hours: string | null;
  distance_mi?: number;
};

export type Vehicle = {
  id: number;
  plate: string;
  state: string | null;
  nickname: string | null;
  make: string | null;
  model: string | null;
  color: string | null;
  is_default: number;
};

export type PaymentMethod = {
  id: number;
  brand: string;
  last4: string;
  exp_month: number;
  exp_year: number;
  is_default: number;
};

export type Session = {
  id: number;
  zone_number: string;
  zone_name: string;
  city: string;
  address: string | null;
  plate: string;
  plate_state: string | null;
  nickname: string | null;
  started_at: string;
  expires_at: string;
  stopped_at: string | null;
  total_cents: number;
  status: 'active' | 'stopped' | 'expired';
};

async function request<T>(path: string, opts: RequestInit & { token?: string | null } = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(opts.headers as Record<string, string> | undefined),
  };
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data as T;
}

export const api = {
  signup: (body: { email: string; password: string; first_name: string; last_name: string; phone?: string }) =>
    request<{ token: string; user: any }>('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: any }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: (token: string) => request<{ user: any }>('/me', { token }),

  zones: (q?: string) => request<{ zones: Zone[] }>(`/zones${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  zone: (zoneNumber: string) => request<{ zone: Zone }>(`/zones/${zoneNumber}`),

  activeSessions: (token: string) =>
    request<{ sessions: Session[] }>('/sessions/active', { token }),
  history: (token: string) =>
    request<{ sessions: Session[] }>('/sessions', { token }),
  startSession: (
    token: string,
    body: { zone_number: string; vehicle_id: number; minutes: number; payment_method_id?: number },
  ) => request<{ session: any; zone: Zone; vehicle: Vehicle }>('/sessions', {
    method: 'POST',
    token,
    body: JSON.stringify(body),
  }),
  extendSession: (token: string, id: number, minutes: number) =>
    request<{ session: any }>(`/sessions/${id}/extend`, {
      method: 'POST',
      token,
      body: JSON.stringify({ minutes }),
    }),
  stopSession: (token: string, id: number) =>
    request<{ session: any }>(`/sessions/${id}/stop`, { method: 'POST', token }),

  vehicles: (token: string) => request<{ vehicles: Vehicle[] }>('/vehicles', { token }),
  addVehicle: (token: string, body: Partial<Vehicle>) =>
    request<{ vehicle: Vehicle }>('/vehicles', { method: 'POST', token, body: JSON.stringify(body) }),
  deleteVehicle: (token: string, id: number) =>
    request<{ ok: boolean }>(`/vehicles/${id}`, { method: 'DELETE', token }),

  paymentMethods: (token: string) =>
    request<{ payment_methods: PaymentMethod[] }>('/payment-methods', { token }),
  addPaymentMethod: (token: string, body: { number: string; exp_month: number; exp_year: number; cvc: string; is_default?: boolean }) =>
    request<{ payment_method: PaymentMethod }>('/payment-methods', {
      method: 'POST',
      token,
      body: JSON.stringify(body),
    }),
  deletePaymentMethod: (token: string, id: number) =>
    request<{ ok: boolean }>(`/payment-methods/${id}`, { method: 'DELETE', token }),
};

'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

type User = { id: number; email: string; first_name: string; last_name: string; phone?: string };

type AuthCtx = {
  token: string | null;
  user: User | null;
  setSession: (token: string, user: User) => void;
  signOut: () => void;
  loading: boolean;
};

const Ctx = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const t = localStorage.getItem('parkway_token');
      const u = localStorage.getItem('parkway_user');
      if (t) setToken(t);
      if (u) setUser(JSON.parse(u));
    } catch {}
    setLoading(false);
  }, []);

  const setSession = (t: string, u: User) => {
    setToken(t);
    setUser(u);
    localStorage.setItem('parkway_token', t);
    localStorage.setItem('parkway_user', JSON.stringify(u));
  };

  const signOut = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('parkway_token');
    localStorage.removeItem('parkway_user');
  };

  return <Ctx.Provider value={{ token, user, setSession, signOut, loading }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}

export function useRequireAuth() {
  const auth = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (!auth.loading && !auth.token) router.replace('/login');
  }, [auth.loading, auth.token, router]);
  return auth;
}

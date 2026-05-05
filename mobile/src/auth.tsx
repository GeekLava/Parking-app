import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type User = { id: number; email: string; first_name: string; last_name: string; phone?: string };

type AuthCtx = {
  token: string | null;
  user: User | null;
  setSession: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
  ready: boolean;
};

const Ctx = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem('parkway_token');
      const u = await AsyncStorage.getItem('parkway_user');
      if (t) setToken(t);
      if (u) setUser(JSON.parse(u));
      setReady(true);
    })();
  }, []);

  const setSession = async (t: string, u: User) => {
    setToken(t);
    setUser(u);
    await AsyncStorage.setItem('parkway_token', t);
    await AsyncStorage.setItem('parkway_user', JSON.stringify(u));
  };

  const signOut = async () => {
    setToken(null);
    setUser(null);
    await AsyncStorage.multiRemove(['parkway_token', 'parkway_user']);
  };

  return <Ctx.Provider value={{ token, user, setSession, signOut, ready }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

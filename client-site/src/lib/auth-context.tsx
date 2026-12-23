'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiFetch, clearTokens, getToken, setTokens } from './api';

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  studentCode?: string | null;
  roles: string[];
  permissions: string[];
}

interface AppContextValue {
  user: ClientUser | null;
  loading: boolean;
  lang: 'en' | 'bn';
  setLang: (l: 'en' | 'bn') => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLangState] = useState<'en' | 'bn'>('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('lmq_lang');
    if (savedLang === 'bn' || savedLang === 'en') setLangState(savedLang);

    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch<ClientUser>('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('lmq_user', JSON.stringify(res.data));
      })
      .catch(() => {
        clearTokens();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const setLang = (l: 'en' | 'bn') => {
    setLangState(l);
    localStorage.setItem('lmq_lang', l);
  };

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ accessToken: string; refreshToken: string; user: ClientUser }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) },
    );
    setTokens(res.data.accessToken, res.data.refreshToken);
    localStorage.setItem('lmq_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await apiFetch<{ accessToken: string; refreshToken: string; user: ClientUser }>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify({ name, email, password }) },
    );
    setTokens(res.data.accessToken, res.data.refreshToken);
    localStorage.setItem('lmq_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
  };

  const logout = () => {
    apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    clearTokens();
    setUser(null);
  };

  return (
    <AppContext.Provider value={{ user, loading, lang, setLang, login, register, logout }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiRequest, clearStoredTokens, getStoredToken, setStoredTokens } from './api';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
  isActive: boolean;
}

interface AuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  hasPermission: (perm: string) => boolean;
  hasRole: (...roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem('lmq_admin_user');
      return saved ? (JSON.parse(saved) as AdminUser) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest<AdminUser>('/auth/me')
      .then((res) => {
        setUser(res.data);
        localStorage.setItem('lmq_admin_user', JSON.stringify(res.data));
      })
      .catch(() => {
        clearStoredTokens();
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await apiRequest<{
      accessToken: string;
      refreshToken: string;
      user: AdminUser;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const allowedStaff = [
      'SUPER_ADMIN',
      'ADMIN',
      'MODERATOR',
      'QUESTION_EDITOR',
      'QUESTION_VERIFIER',
      'EXAM_MANAGER',
      'MANAGER',
    ];
    const isStaff = res.data.user.roles.some((r) => allowedStaff.includes(r));
    if (!isStaff) {
      throw new Error('This account does not have admin or staff panel privileges.');
    }
    setStoredTokens(res.data.accessToken, res.data.refreshToken);
    localStorage.setItem('lmq_admin_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
  };

  const logout = () => {
    apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    clearStoredTokens();
    setUser(null);
  };

  const hasPermission = (perm: string) => {
    if (!user) return false;
    if (user.roles.includes('SUPER_ADMIN')) return true;
    return user.permissions.includes(perm);
  };

  const hasRole = (...roles: string[]) => {
    if (!user) return false;
    return roles.some((r) => user.roles.includes(r));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasPermission, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

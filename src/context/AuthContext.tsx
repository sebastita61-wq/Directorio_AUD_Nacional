'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole } from '@/types/auditor';

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'mousemove', 'scroll', 'touchstart'] as const;
export interface AuthUser {
  id: string; documentNumber: string; fullName: string; email: string; role: UserRole;
  roleTitle: string; companyId: string | null; companyName: string | null; canViewSalary: boolean;
}
interface AuthContextType {
  user: AuthUser | null; isLoading: boolean; isRecovery: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  requestPasswordReset: (email: string) => Promise<void>; updatePassword: (password: string) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const lastActivity = useRef(Date.now());
  const lastHeartbeat = useRef(0);

  const logout = useCallback(async () => {
    setUser(null);
    try { await fetch('/api/auth/logout', { method: 'POST' }); } finally { router.replace('/login'); }
  }, [router]);

  const refreshSession = useCallback(async () => {
    const response = await fetch('/api/auth/session', { cache: 'no-store' });
    if (!response.ok) return null;
    const body = await response.json();
    return body.user as AuthUser | null;
  }, []);

  useEffect(() => {
    let active = true;
    void refreshSession().then((sessionUser) => {
      if (active) { setUser(sessionUser); lastActivity.current = Date.now(); }
    }).catch(() => setUser(null)).finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [refreshSession]);

  useEffect(() => {
    if (!user) return;
    const markActivity = () => {
      const now = Date.now();
      lastActivity.current = now;
      if (now - lastHeartbeat.current > 60_000) {
        lastHeartbeat.current = now;
        void fetch('/api/auth/activity', { method: 'POST' }).then((response) => { if (response.status === 401) void logout(); }).catch(() => undefined);
      }
    };
    const checkIdle = () => { if (Date.now() - lastActivity.current >= IDLE_TIMEOUT_MS) void logout(); };
    ACTIVITY_EVENTS.forEach((event) => window.addEventListener(event, markActivity, { passive: true }));
    const timer = window.setInterval(checkIdle, 15_000);
    return () => { ACTIVITY_EVENTS.forEach((event) => window.removeEventListener(event, markActivity)); window.clearInterval(timer); };
  }, [user, logout]);

  const login = async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Correo o contraseña incorrectos.');
    const authenticatedUser = await refreshSession();
    if (!authenticatedUser) throw new Error('No fue posible recuperar la sesión.');
    lastActivity.current = Date.now(); setUser(authenticatedUser); return authenticatedUser;
  };

  const requestPasswordReset = async (_email: string) => { throw new Error('El restablecimiento por correo no está configurado. Solicita al administrador que actualice la contraseña en PostgreSQL.'); };
  const updatePassword = async (_password: string) => { throw new Error('La actualización de contraseña debe realizarla un administrador en PostgreSQL.'); };

  return <AuthContext.Provider value={{ user, isLoading, isRecovery: false, login, requestPasswordReset, updatePassword, logout }}>{children}</AuthContext.Provider>;
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

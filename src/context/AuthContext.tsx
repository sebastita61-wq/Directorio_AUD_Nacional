'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole } from '@/types/auditor';

export interface AuthUser {
  id: string;
  documentNumber: string;
  fullName: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  companyId: string | null;
  companyName: string | null;
  canViewSalary: boolean;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  loginByCedula: (cedula: string) => Promise<AuthUser | null>;
  loginAs: (userKey: 'julio' | 'sebastian' | 'director_ssn') => AuthUser;
  logout: () => void;
}

export const KNOWN_USERS: Record<string, AuthUser> = {
  julio: {
    id: 'user-admin-julio',
    documentNumber: '10101010',
    fullName: 'Julio César Mora',
    email: 'julio@directorioaud.co',
    role: 'super_admin',
    roleTitle: 'Director de Auditoria EE',
    companyId: null,
    companyName: 'Red Nacional (Todas las Zonas)',
    canViewSalary: true,
  },
  sebastian: {
    id: 'user-admin-sebastian',
    documentNumber: '12345678',
    fullName: 'Sebastián',
    email: 'sebastian@directorioaud.co',
    role: 'super_admin',
    roleTitle: 'Super Administrador',
    companyId: null,
    companyName: 'Red Nacional (Todas las Zonas)',
    canViewSalary: true,
  },
  director_ssn: {
    id: 'user-director-pantoja',
    documentNumber: '13062539',
    fullName: 'Jose Maria Jesus Pantoja',
    email: 'jose.pantoja@supergirosnarino.co',
    role: 'company_director',
    roleTitle: 'Director de Zona',
    companyId: 'comp-01',
    companyName: 'Superservicios de Nariño (Empresa 1)',
    canViewSalary: true,
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('auditnet_session');
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        // Por defecto para desarrollo, iniciar como Sebastián
        setUser(KNOWN_USERS.sebastian);
        localStorage.setItem('auditnet_session', JSON.stringify(KNOWN_USERS.sebastian));
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginByCedula = async (cedulaInput: string): Promise<AuthUser | null> => {
    const cleanCedula = cedulaInput.replace(/\D/g, '').trim();
    const lowerInput = cedulaInput.toLowerCase().trim();

    let matchedUser: AuthUser | null = null;

    // 1. Super Administrador: Julio
    if (cleanCedula === '10101010' || lowerInput.includes('julio')) {
      matchedUser = KNOWN_USERS.julio;
    }
    // 2. Super Administrador: Sebastián
    else if (cleanCedula === '12345678' || lowerInput.includes('sebastian') || lowerInput.includes('sebastián')) {
      matchedUser = KNOWN_USERS.sebastian;
    }
    // 3. Director de Zona: Jose M. Pantoja (Empresa 1) o cualquier cédula de director
    else if (cleanCedula === '13062539' || lowerInput.includes('director')) {
      matchedUser = KNOWN_USERS.director_ssn;
    }
    // 4. Cualquier otra cédula se asigna a Director de Zona por defecto
    else {
      matchedUser = {
        id: `user-director-${cleanCedula}`,
        documentNumber: cleanCedula,
        fullName: 'Director de Zona Autorizado',
        email: `director.${cleanCedula}@zona.co`,
        role: 'company_director',
        roleTitle: 'Director de Zona',
        companyId: 'comp-01',
        companyName: 'Superservicios de Nariño (Empresa 1)',
        canViewSalary: true,
      };
    }

    if (matchedUser) {
      setUser(matchedUser);
      localStorage.setItem('auditnet_session', JSON.stringify(matchedUser));
      return matchedUser;
    }

    return null;
  };

  const loginAs = (userKey: 'julio' | 'sebastian' | 'director_ssn'): AuthUser => {
    const selected = KNOWN_USERS[userKey] || KNOWN_USERS.sebastian;
    setUser(selected);
    localStorage.setItem('auditnet_session', JSON.stringify(selected));
    return selected;
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('auditnet_session');
      sessionStorage.clear();
    } catch (e) {
      console.error(e);
    }
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, loginByCedula, loginAs, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

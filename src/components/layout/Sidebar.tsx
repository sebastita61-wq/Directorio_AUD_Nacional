'use client';

import React from 'react';
import {
  Users,
  Building2,
  FileText,
  BarChart3,
  ShieldCheck,
  Lock,
  LogOut
} from 'lucide-react';
import { UserRole } from '@/types/auditor';
import { useAuth } from '@/context/AuthContext';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  noveltiesCount: number;
  currentRole: UserRole;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  noveltiesCount,
  currentRole,
}) => {
  const { logout, user } = useAuth();
  const isSuperAdmin = currentRole === 'super_admin';

  return (
    <aside className="w-64 bg-[#0a0f1d] border-r border-[#1a2336] flex flex-col justify-between h-screen shrink-0 sticky top-0">
      {/* Brand Header */}
      <div>
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#1a2336]">
          <div className="w-9 h-9 rounded-xl bg-blue-900 flex items-center justify-center shadow-md shadow-blue-950/10">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-base tracking-tight">Auden</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-400 tracking-wide">Talento y Auditoría</p>
          </div>
        </div>

        {/* Navigation Sections */}
        <div className="px-3 py-4 space-y-6">
          {/* SECCIÓN 1: VISTAS PRINCIPALES */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {isSuperAdmin ? 'Monitoreo Nacional' : 'Mi Zona Operativa'}
            </div>
            <nav className="space-y-1">
              <button
                onClick={() => onSelectTab('directorio')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  currentTab === 'directorio'
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Users className="w-4 h-4" />
                  <span>Directorio de Auditores</span>
                </div>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#141e33] text-slate-300 border border-[#22304d]">
                  10
                </span>
              </button>

              <button
                onClick={() => onSelectTab('novedades')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  currentTab === 'novedades'
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4" />
                  <span>Historial de Novedades</span>
                </div>
                {noveltiesCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-sky-400 border border-blue-500/30">
                    {noveltiesCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => onSelectTab('indicadores')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  currentTab === 'indicadores'
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <BarChart3 className="w-4 h-4" />
                  <span>
                    {isSuperAdmin ? 'Métricas Consolidadas' : 'Métricas de mi Zona'}
                  </span>
                </div>
              </button>
            </nav>
          </div>

          {/* SECCIÓN 2: RED EMPRESARIAL (SOLO SUPER ADMIN) */}
          {isSuperAdmin && (
            <div>
              <div className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Estructura de la Red
              </div>
              <nav className="space-y-1">
                <button
                  onClick={() => onSelectTab('empresas')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    currentTab === 'empresas'
                      ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4" />
                    <span>Red de 20 Empresas</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400">
                    20 Zonas
                  </span>
                </button>

                {currentRole === 'super_admin' && (
                  <button
                    onClick={() => onSelectTab('seguridad')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      currentTab === 'seguridad'
                        ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Lock className="w-4 h-4" />
                      <span>Seguridad y Permisos</span>
                    </div>
                  </button>
                )}
              </nav>
            </div>
          )}
        </div>
      </div>

      {/* Pie del Menú Lateral: Únicamente el Avatar y Rol del Usuario Autenticado */}
      <div className="p-3 border-t border-[#1a2336] bg-[#080d19]">
        <div className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-[#111726] border border-[#1e293b]">
          <div className="flex items-center gap-2.5 overflow-hidden">
            {/* Avatar circular con iniciales */}
            <div className="w-9 h-9 rounded-full bg-blue-700 flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-sm">
              {user?.fullName
                ? user.fullName
                    .split(' ')
                    .map((w) => w[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join('')
                : isSuperAdmin
                ? 'SA'
                : 'DZ'}
            </div>

            {/* Nombre y Rol */}
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">
                {user?.fullName || (isSuperAdmin ? 'Super Administrador' : 'Director de Zona')}
              </p>
              <p className="text-[10px] text-sky-400 font-medium truncate">
                {user?.roleTitle || (isSuperAdmin ? 'Super Administrador' : 'Director de Zona')}
              </p>
            </div>
          </div>

          {/* Botón de cierre de sesión */}
          <button
            type="button"
            onClick={() => logout()}
            title="Cerrar sesión"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};

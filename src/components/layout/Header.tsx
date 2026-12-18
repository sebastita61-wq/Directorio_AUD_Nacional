'use client';

import React from 'react';
import {
  Search,
  Building2,
  LogOut,
  UserCheck
} from 'lucide-react';
import { Company, UserRole } from '@/types/auditor';
import { useAuth } from '@/context/AuthContext';
import { CuyIcon } from '@/components/companies/CuyIcon';

interface HeaderProps {
  companies: Company[];
  selectedCompanyId: string;
  onSelectCompany: (companyId: string) => void;
  searchTerm: string;
  onSearchChange: (search: string) => void;
  currentRole: UserRole;
}

export const Header: React.FC<HeaderProps> = ({
  companies,
  selectedCompanyId,
  onSelectCompany,
  searchTerm,
  onSearchChange,
  currentRole,
}) => {
  const { user, logout } = useAuth();
  const isSuperAdmin = currentRole === 'super_admin';
  const selectedCompany = companies.find((company) => company.id === selectedCompanyId);

  return (
    <header className="h-16 border-b border-[#1a2336] bg-[#0c1222]/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Selector de Zona & Buscador */}
      <div className="flex items-center gap-4 flex-1 max-w-2xl">
        {/* Selector de Empresa/Zona */}
        <div className="relative min-w-[260px]">
          <div className="flex items-center gap-2 bg-[#121929] border border-[#1e293b] rounded-lg px-3 py-1.5 focus-within:border-blue-500 transition">
            <Building2 className="w-4 h-4 text-sky-400 shrink-0" />
            {selectedCompany?.acronym === 'SSN' && <CuyIcon className="h-5 w-5 shrink-0" />}
            
            {isSuperAdmin ? (
              /* Super Admin: puede alternar entre las 20 zonas */
              <select
                value={selectedCompanyId}
                onChange={(e) => onSelectCompany(e.target.value)}
                className="bg-transparent text-xs font-semibold text-white focus:outline-none w-full cursor-pointer"
              >
                <option value="all" className="bg-[#0f172a] text-white">
                  Todas las Zonas (Red 20 Empresas)
                </option>
                {companies.map((comp) => (
                  <option key={comp.id} value={comp.id} className="bg-[#0f172a] text-white">
                    {comp.name} ({comp.acronym}) {comp.auditorsCount > 0 ? `• [${comp.auditorsCount}]` : '• [0]'}
                  </option>
                ))}
              </select>
            ) : (
              /* Director de Zona: nombre limpio sin etiqueta ni candado */
              <div className="flex items-center w-full text-xs font-semibold text-white py-0.5 truncate">
                <span className="truncate">
                  {selectedCompany?.name || 'Superservicios de Nariño'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Buscador en la zona activa */}
        <div className="relative flex-1">
          <div className="flex items-center gap-2 bg-[#121929] border border-[#1e293b] rounded-lg px-3 py-1.5 focus-within:border-blue-500 transition">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Buscar por auditor, cargo, cédula o profesión..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full"
            />
            {searchTerm && (
              <button
                onClick={() => onSearchChange('')}
                className="text-[10px] text-slate-400 hover:text-white px-1.5 py-0.5 rounded bg-slate-800 cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right: Indicador Conectado, Usuario activo y Botón Cerrar Sesión */}
      <div className="flex items-center gap-3">
        {/* Indicador de estado: Conectado */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Conectado</span>
        </div>

        {/* Identificador de usuario */}
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#121929] border border-[#1e293b] text-xs">
          <UserCheck className="w-3.5 h-3.5 text-sky-400" />
          <span className="font-semibold text-white">{user?.fullName || 'Usuario'}</span>
          <span className="text-[10px] text-slate-400">({user?.roleTitle || (isSuperAdmin ? 'Super Administrador' : 'Usuario')})</span>
        </div>

        {/* Botón Cerrar Sesión */}
        <button
          type="button"
          onClick={() => logout()}
          title="Cerrar sesión e ir a la pantalla de login"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition text-xs font-semibold cursor-pointer active:scale-95"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </header>
  );
};

'use client';

import React from 'react';
import { ShieldCheck, Lock, Key, Database, CheckCircle2, AlertCircle } from 'lucide-react';
import { UserRole } from '@/types/auditor';

interface SecurityViewProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
}

export const SecurityView: React.FC<SecurityViewProps> = ({ currentRole, onRoleChange }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Arquitectura de Seguridad, Permisos y RLS
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Matriz de control de acceso a nivel de fila (Row Level Security) y protección de datos conforme a la Ley 1581 de 2012
        </p>
      </div>

      {/* Role Simulator Banner */}
      <div className="bg-[#0f1626] border border-[#1b2538] rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
          <Key className="w-4 h-4 text-sky-400" />
          Probar Permisos en Tiempo Real
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Selecciona un rol para comprobar cómo cambia dinámicamente el acceso a campos salariales, cédulas y capacidades de aprobación en la aplicación:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => onRoleChange('super_admin')}
            className={`p-4 rounded-xl border text-left transition ${
              currentRole === 'super_admin'
                ? 'bg-blue-600/15 border-blue-500 text-white'
                : 'bg-[#121929] border-[#1d273a] text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-sm text-white">Super Administrador Central</span>
              {currentRole === 'super_admin' && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500 text-white font-bold">
                  Activo
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300">
              Acceso total: consulta de 20 empresas, visualización salarial completa, aprobación de novedades y exportación de reportes.
            </p>
          </button>

          <button
            onClick={() => onRoleChange('company_director')}
            className={`p-4 rounded-xl border text-left transition ${
              currentRole === 'company_director'
                ? 'bg-blue-600/15 border-blue-500 text-white'
                : 'bg-[#121929] border-[#1d273a] text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-sm text-white">Director de Zona (SSN Nariño)</span>
              {currentRole === 'company_director' && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500 text-white font-bold">
                  Activo
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300">
              Acceso restringido: consulta de su propia empresa, salarios bloqueados por política RLS, radicación de novedades (sin auto-aprobación).
            </p>
          </button>
        </div>
      </div>

      {/* Permissions Matrix */}
      <div className="bg-[#0f1626] border border-[#1b2538] rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-[#182338]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            Matriz de Permisos por Rol (Cumplimiento de Especificación Técnica)
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#121929] text-slate-400 border-b border-[#182338]">
              <tr>
                <th className="py-3 px-4 font-semibold">Funcionalidad / Recurso</th>
                <th className="py-3 px-4 font-semibold text-center">Administrador Central</th>
                <th className="py-3 px-4 font-semibold text-center">Director de Zona</th>
                <th className="py-3 px-4 font-semibold text-center">Consulta General</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#182338] text-slate-300">
              <tr>
                <td className="py-3 px-4 font-medium text-white">Ver Directorio General (20 Empresas)</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí (Global)</td>
                <td className="py-3 px-4 text-center text-slate-400">Solo su empresa</td>
                <td className="py-3 px-4 text-center text-slate-400">Según asignación</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Consultar Ficha y Datos Académicos</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Acceso a Salarios y Compensación</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí (Autorizado)</td>
                <td className="py-3 px-4 text-center text-rose-400 font-semibold">No (Bloqueado)</td>
                <td className="py-3 px-4 text-center text-rose-400 font-semibold">No (Bloqueado)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Radicar Solicitudes de Novedad</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
                <td className="py-3 px-4 text-center text-rose-400 font-semibold">No</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Aprobar / Rechazar Novedades</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí (Aprobador)</td>
                <td className="py-3 px-4 text-center text-rose-400 font-semibold">No</td>
                <td className="py-3 px-4 text-center text-rose-400 font-semibold">No</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Generar y Descargar Hoja de Vida PDF</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


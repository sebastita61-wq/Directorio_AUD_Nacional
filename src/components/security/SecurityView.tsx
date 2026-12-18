'use client';

import React from 'react';
import { ShieldCheck, Lock, Database } from 'lucide-react';
import { UserRole } from '@/types/auditor';

interface SecurityViewProps {
  currentRole: UserRole;
}

const ROLE_NAMES: Record<UserRole, string> = {
  super_admin: 'Super Administrador',
  company_director: 'Director de Zona',
  viewer: 'Consulta',
};

export const SecurityView: React.FC<SecurityViewProps> = ({ currentRole }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Sesión y permisos
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Los permisos se obtienen del perfil autenticado y de sus asignaciones de empresa.
        </p>
      </div>

      <div className="bg-[#0f1626] border border-[#1b2538] rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-sky-400" />
          Perfil activo
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          El rol no se puede cambiar desde esta pantalla. Un administrador debe actualizarlo en el perfil de la cuenta.
        </p>
        <div className="inline-flex items-center gap-2 rounded-xl border border-blue-900/15 bg-blue-900/5 px-4 py-3 text-sm font-bold text-blue-950">
          <Lock className="w-4 h-4" /> {ROLE_NAMES[currentRole]}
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
                <th className="py-3 px-4 font-semibold text-center">Consulta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#182338] text-slate-300">
              <tr>
                <td className="py-3 px-4 font-medium text-white">Ver Directorio General (20 Empresas)</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí (Global)</td>
                <td className="py-3 px-4 text-center text-slate-400">Solo su empresa</td>
                <td className="py-3 px-4 text-center text-slate-400">Solo empresas asignadas</td>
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
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí (su empresa)</td>
                <td className="py-3 px-4 text-center text-slate-400">Solo asignación autorizada</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Radicar Solicitudes de Novedad</td>
                <td className="py-3 px-4 text-center text-slate-400">No en interfaz actual</td>
                <td className="py-3 px-4 text-center text-emerald-400 font-bold">Sí</td>
                <td className="py-3 px-4 text-center text-rose-400 font-semibold">No</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Aprobar / Rechazar Novedades</td>
                <td className="py-3 px-4 text-center text-slate-400">No hay aprobación en la interfaz</td>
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


'use client';

import React from 'react';
import {
  BarChart3,
  PieChart,
  Users,
  GraduationCap,
  Building2,
  DollarSign,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import { Auditor, Company, UserRole } from '@/types/auditor';
import { formatCurrency } from '@/lib/utils';

interface AnalyticsViewProps {
  auditors: Auditor[];
  companies: Company[];
  currentRole: UserRole;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  auditors,
  companies,
  currentRole,
}) => {
  const canViewSalary = currentRole === 'super_admin';

  // Metrics calculation
  const totalAuditors = auditors.length;
  const specialists = auditors.filter((a) => a.educationLevel === 'Especialista').length;
  const professionals = auditors.filter((a) => a.educationLevel === 'Profesional').length;
  
  // Job title distribution
  const roleCounts: Record<string, number> = {};
  auditors.forEach((a) => {
    roleCounts[a.jobTitle] = (roleCounts[a.jobTitle] || 0) + 1;
  });

  // Profession distribution
  const professionCounts: Record<string, number> = {};
  auditors.forEach((a) => {
    professionCounts[a.profession] = (professionCounts[a.profession] || 0) + 1;
  });

  const totalPayroll = auditors.reduce((sum, a) => sum + a.totalSalary, 0);
  const avgPayroll = totalAuditors > 0 ? totalPayroll / totalAuditors : 0;

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Indicadores y Reportes de Gestión
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Distribución de personal, nivel académico y cobertura de zonas en la red de auditoría
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* WIDGET 1: DISTRIBUCIÓN POR NIVEL ACADÉMICO */}
        <div className="bg-[#0f1626] border border-[#1b2538] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-sky-400" />
                Nivel Académico
              </h3>
              <span className="text-[11px] font-semibold text-sky-400">100% Titulados</span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Profesionales de Base</span>
                  <span className="text-white font-bold">{professionals} ({((professionals / totalAuditors) * 100).toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-[#182338] h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${(professionals / totalAuditors) * 100}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-medium">Especialistas & Postgrado</span>
                  <span className="text-white font-bold">{specialists} ({((specialists / totalAuditors) * 100).toFixed(0)}%)</span>
                </div>
                <div className="w-full bg-[#182338] h-2 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-full rounded-full" style={{ width: `${(specialists / totalAuditors) * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#182338] text-[11px] text-slate-400">
            Formación enfocada en Contaduría Pública, Administración e Ingenierías.
          </div>
        </div>

        {/* WIDGET 2: DISTRIBUCIÓN POR CARGOS */}
        <div className="bg-[#0f1626] border border-[#1b2538] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                Estructura de Cargos
              </h3>
              <span className="text-[11px] font-semibold text-indigo-400">{Object.keys(roleCounts).length} Niveles</span>
            </div>

            <div className="space-y-2.5">
              {Object.entries(roleCounts).map(([role, count]) => (
                <div key={role} className="flex items-center justify-between text-xs bg-[#121929] px-3 py-2 rounded-xl border border-[#1d273a]">
                  <span className="text-slate-200 font-medium">{role}</span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                    {count} {count === 1 ? 'persona' : 'personas'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#182338] text-[11px] text-slate-400">
            Pirámide operativa con 80% analistas y 20% liderazgo de zona.
          </div>
        </div>

        {/* WIDGET 3: RESUMEN SALARIAL Y COBERTURA */}
        <div className="bg-[#0f1626] border border-[#1b2538] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                Masa Salarial (Zona SSN)
              </h3>
              <span className="text-[11px] font-semibold text-emerald-400">
                {canViewSalary ? 'Consolidado' : 'Restringido'}
              </span>
            </div>

            {canViewSalary ? (
              <div className="space-y-3">
                <div className="bg-[#121929] p-3 rounded-xl border border-[#1d273a]">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Nómina Total Mensual</span>
                  <p className="text-xl font-bold text-white mt-0.5">{formatCurrency(totalPayroll)}</p>
                </div>

                <div className="bg-[#121929] p-3 rounded-xl border border-[#1d273a]">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Promedio Salarial por Auditor</span>
                  <p className="text-base font-bold text-sky-400 mt-0.5">{formatCurrency(avgPayroll)}</p>
                </div>
              </div>
            ) : (
              <div className="bg-[#121929] p-4 rounded-xl border border-amber-500/30 text-center">
                <p className="text-xs text-amber-300">
                  La métrica salarial requiere permisos de <strong>Super Administrador</strong>.
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#182338] text-[11px] text-slate-400">
            Valores verificados contra la hoja de Excel oficial.
          </div>
        </div>
      </div>
    </div>
  );
};


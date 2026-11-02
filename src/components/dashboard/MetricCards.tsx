'use client';

import React from 'react';
import {
  Users,
  Award,
  Clock,
  Cake,
  TrendingUp,
  Briefcase,
  ChevronRight
} from 'lucide-react';
import { MetricSummary } from '@/types/auditor';
import { KpiType } from './KpiDetailModal';

interface MetricCardsProps {
  metrics: MetricSummary;
  selectedCompanyName: string;
  onSelectKpi: (kpiType: KpiType) => void;
}

export const MetricCards: React.FC<MetricCardsProps> = ({
  metrics,
  selectedCompanyName,
  onSelectKpi,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mb-6">
      {/* CARD 1: TOTAL AUDITORES */}
      <div
        onClick={() => onSelectKpi('active')}
        className="bg-[#0f1626] border border-[#1d273b] hover:border-blue-500/70 rounded-xl p-4 transition-all group cursor-pointer hover:scale-[1.01] active:scale-[0.99] shadow-sm hover:shadow-blue-500/10"
      >
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Auditores Activos</span>
          <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 group-hover:scale-110 transition">
            <Users className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{metrics.activeAuditors}</span>
          <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" />
            100% operativo
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span className="truncate">{selectedCompanyName}</span>
          <span className="text-sky-400 text-[10px] opacity-0 group-hover:opacity-100 transition flex items-center">
            Ver detalle <ChevronRight className="w-3 h-3" />
          </span>
        </div>
        <div className="mt-2.5 h-1 w-full bg-[#182236] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-sky-400 rounded-full w-full" />
        </div>
      </div>

      {/* CARD 2: LIDERAZGO & COORDINACIÓN */}
      <div
        onClick={() => onSelectKpi('leadership')}
        className="bg-[#0f1626] border border-[#1d273b] hover:border-indigo-500/70 rounded-xl p-4 transition-all group cursor-pointer hover:scale-[1.01] active:scale-[0.99] shadow-sm hover:shadow-indigo-500/10"
      >
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Liderazgo & Coord.</span>
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition">
            <Briefcase className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{metrics.coordinatorsAndManagers}</span>
          <span className="text-[11px] font-medium text-indigo-400">1 Gerente, 1 Coord.</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span className="truncate">Supervisión de zona</span>
          <span className="text-indigo-400 text-[10px] opacity-0 group-hover:opacity-100 transition flex items-center">
            Ver detalle <ChevronRight className="w-3 h-3" />
          </span>
        </div>
        <div className="mt-2.5 h-1 w-full bg-[#182236] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-400 rounded-full w-[25%]" />
        </div>
      </div>

      {/* CARD 3: NIVEL ESPECIALISTA */}
      <div
        onClick={() => onSelectKpi('specialists')}
        className="bg-[#0f1626] border border-[#1d273b] hover:border-sky-500/70 rounded-xl p-4 transition-all group cursor-pointer hover:scale-[1.01] active:scale-[0.99] shadow-sm hover:shadow-sky-500/10"
      >
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Especialistas</span>
          <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-400 group-hover:scale-110 transition">
            <Award className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{metrics.specialistsCount}</span>
          <span className="text-[11px] font-medium text-sky-400">20% del equipo</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span className="truncate">Postgrados acreditados</span>
          <span className="text-sky-400 text-[10px] opacity-0 group-hover:opacity-100 transition flex items-center">
            Ver detalle <ChevronRight className="w-3 h-3" />
          </span>
        </div>
        <div className="mt-2.5 h-1 w-full bg-[#182236] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-sky-500 to-cyan-400 rounded-full w-[20%]" />
        </div>
      </div>

      {/* CARD 4: NOVEDADES REPORTADAS */}
      <div
        onClick={() => onSelectKpi('novelties')}
        className="bg-[#0f1626] border border-[#1d273b] hover:border-amber-500/70 rounded-xl p-4 transition-all group cursor-pointer hover:scale-[1.01] active:scale-[0.99] shadow-sm hover:shadow-amber-500/10"
      >
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Novedades</span>
          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 group-hover:scale-110 transition">
            <Clock className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{metrics.totalNovelties}</span>
          <span className="text-[11px] font-medium text-amber-400">Reportadas</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span className="truncate">Historial de cambios</span>
          <span className="text-amber-400 text-[10px] opacity-0 group-hover:opacity-100 transition flex items-center">
            Ver detalle <ChevronRight className="w-3 h-3" />
          </span>
        </div>
        <div className="mt-2.5 h-1 w-full bg-[#182236] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full w-[60%]" />
        </div>
      </div>

      {/* CARD 5: CUMPLEAÑOS / FECHAS */}
      <div
        onClick={() => onSelectKpi('birthdays')}
        className="bg-[#0f1626] border border-[#1d273b] hover:border-rose-500/70 rounded-xl p-4 transition-all group cursor-pointer hover:scale-[1.01] active:scale-[0.99] shadow-sm hover:shadow-rose-500/10"
      >
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider">Cumpleaños Mes</span>
          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 group-hover:scale-110 transition">
            <Cake className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{metrics.birthdaysThisMonth}</span>
          <span className="text-[11px] font-medium text-rose-400">Próximos</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span className="truncate">Julio y Agosto</span>
          <span className="text-rose-400 text-[10px] opacity-0 group-hover:opacity-100 transition flex items-center">
            Ver detalle <ChevronRight className="w-3 h-3" />
          </span>
        </div>
        <div className="mt-2.5 h-1 w-full bg-[#182236] rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-rose-500 to-pink-400 rounded-full w-[30%]" />
        </div>
      </div>
    </div>
  );
};

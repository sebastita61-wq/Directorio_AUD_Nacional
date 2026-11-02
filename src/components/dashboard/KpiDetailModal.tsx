'use client';

import React from 'react';
import {
  X,
  Users,
  Award,
  Clock,
  Cake,
  Briefcase,
  GraduationCap,
  Calendar,
  Mail,
  CheckCircle2,
  Building2
} from 'lucide-react';
import { Auditor, ChangeRequest } from '@/types/auditor';
import { formatDate, calculateTenure, calculateAge } from '@/lib/utils';

export type KpiType = 'active' | 'leadership' | 'specialists' | 'novelties' | 'birthdays' | null;

interface KpiDetailModalProps {
  kpiType: KpiType;
  onClose: () => void;
  auditors: Auditor[];
  novelties: ChangeRequest[];
  companyName: string;
}

export const KpiDetailModal: React.FC<KpiDetailModalProps> = ({
  kpiType,
  onClose,
  auditors,
  novelties,
  companyName,
}) => {
  if (!kpiType) return null;

  const activeAuditors = auditors.filter((a) => a.status === 'active');
  const leadershipTeam = auditors.filter(
    (a) =>
      a.jobTitle.toLowerCase().includes('gerente') ||
      a.jobTitle.toLowerCase().includes('coordinador')
  );
  const specialists = auditors.filter((a) => a.educationLevel === 'Especialista');
  const birthdaysList = auditors
    .filter((a) => a.birthDate)
    .sort((a, b) => a.birthdayDay - b.birthdayDay);

  const getKpiConfig = () => {
    switch (kpiType) {
      case 'active':
        return {
          title: 'Auditores Activos',
          subtitle: `${activeAuditors.length} colaboradores operativos en ${companyName}`,
          icon: Users,
          iconColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
        };
      case 'leadership':
        return {
          title: 'Equipo de Liderazgo & Coordinación',
          subtitle: `${leadershipTeam.length} líderes a cargo de la gestión de auditoría`,
          icon: Briefcase,
          iconColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
        };
      case 'specialists':
        return {
          title: 'Formación Especializada & Postgrados',
          subtitle: `${specialists.length} auditores con especializaciones acreditadas`,
          icon: Award,
          iconColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
        };
      case 'novelties':
        return {
          title: 'Novedades Reportadas en la Zona',
          subtitle: `${novelties.length} novedades registradas en el sistema`,
          icon: Clock,
          iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        };
      case 'birthdays':
        return {
          title: 'Próximos Cumpleaños del Equipo',
          subtitle: 'Fechas de celebración y aniversarios de vida de los colaboradores',
          icon: Cake,
          iconColor: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
        };
    }
  };

  const config = getKpiConfig();
  const IconComponent = config.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-[#0c1220] border border-[#1e2a42] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#182338] bg-gradient-to-r from-[#131d33] to-[#0c1220] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${config.iconColor}`}>
              <IconComponent className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">{config.title}</h3>
              <p className="text-xs text-slate-400 mt-0.5">{config.subtitle}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-6 overflow-y-auto space-y-3">
          {/* 1. AUDITORES ACTIVOS */}
          {kpiType === 'active' && (
            <div className="space-y-2.5">
              {activeAuditors.map((auditor) => (
                <div
                  key={auditor.id}
                  className="bg-[#111726] border border-[#1e293b] rounded-xl p-3 flex items-center justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={auditor.photoUrl}
                      alt={auditor.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-[#243350]"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white leading-tight">{auditor.fullName}</h4>
                      <p className="text-[11px] text-sky-400 font-medium">{auditor.jobTitle} • {auditor.profession}</p>
                    </div>
                  </div>

                  <div className="text-right text-[11px] text-slate-400">
                    <span className="text-slate-300 font-medium block">Antigüedad: {calculateTenure(auditor.hireDate)}</span>
                    <span>Ingreso: {formatDate(auditor.hireDate)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 2. LIDERAZGO & COORDINACIÓN */}
          {kpiType === 'leadership' && (
            <div className="space-y-3">
              {leadershipTeam.map((leader) => (
                <div
                  key={leader.id}
                  className="bg-[#111726] border border-[#1e293b] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={leader.photoUrl}
                      alt={leader.fullName}
                      className="w-14 h-14 rounded-full object-cover border-2 border-indigo-500/40 shadow-md"
                    />
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {leader.jobTitle}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-medium">Activo</span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{leader.fullName}</h4>
                      <p className="text-xs text-slate-300">{leader.profession}</p>
                      {leader.additionalEducation && (
                        <p className="text-[11px] text-indigo-300 mt-0.5 font-medium">
                          {leader.additionalEducation}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-slate-400 space-y-1 sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-[#182338]">
                    <p className="text-slate-200 font-medium">{leader.corporateEmail}</p>
                    <p>{leader.corporatePhone || leader.personalPhone || 'Sin teléfono'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 3. ESPECIALISTAS */}
          {kpiType === 'specialists' && (
            <div className="space-y-3">
              {specialists.map((spec) => (
                <div
                  key={spec.id}
                  className="bg-[#111726] border border-[#1e293b] rounded-xl p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={spec.photoUrl}
                      alt={spec.fullName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-sky-400/40"
                    />
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                        {spec.educationLevel}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1">{spec.fullName}</h4>
                      <p className="text-xs text-slate-300">{spec.profession}</p>
                      <p className="text-xs text-emerald-400 font-semibold mt-0.5">
                        {spec.additionalEducation || 'Especialización culminada'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right text-xs text-slate-400">
                    <p className="text-white font-medium">{spec.jobTitle}</p>
                    <p className="text-[11px] mt-0.5">{spec.companyName}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. NOVEDADES */}
          {kpiType === 'novelties' && (
            <div className="space-y-2.5">
              {novelties.map((nov) => (
                <div
                  key={nov.id}
                  className="bg-[#111726] border border-[#1e293b] rounded-xl p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{nov.auditorName}</span>
                    <span className="text-[10px] text-slate-400">{formatDate(nov.submittedAt)}</span>
                  </div>
                  <p className="text-xs text-slate-300">{nov.reason}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Por: {nov.submittedBy}</span>
                    <span className="text-sky-400 font-medium">Registrada</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5. CUMPLEAÑOS */}
          {kpiType === 'birthdays' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {birthdaysList.map((auditor) => (
                <div
                  key={auditor.id}
                  className="bg-[#111726] border border-[#1e293b] rounded-xl p-3 flex items-center gap-3"
                >
                  <img
                    src={auditor.photoUrl}
                    alt={auditor.fullName}
                    className="w-10 h-10 rounded-full object-cover border border-[#243350]"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">{auditor.fullName}</h4>
                    <p className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                      <Cake className="w-3 h-3" />
                      {auditor.birthdayDay} de {auditor.birthdayMonth}
                    </p>
                    <span className="text-[10px] text-slate-400">
                      Edad: {calculateAge(auditor.birthDate)} años
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#182338] bg-[#0c1220] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};


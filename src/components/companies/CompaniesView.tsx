'use client';

import React from 'react';
import { Building2, MapPin, Users, CheckCircle2, ChevronRight } from 'lucide-react';
import { Company } from '@/types/auditor';
import { CuyIcon } from '@/components/companies/CuyIcon';

interface CompaniesViewProps {
  companies: Company[];
  selectedCompanyId: string;
  onSelectCompany: (companyId: string) => void;
  onNavigateToAuditors: () => void;
}

export const CompaniesView: React.FC<CompaniesViewProps> = ({
  companies,
  selectedCompanyId,
  onSelectCompany,
  onNavigateToAuditors,
}) => {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">
          Red Nacional de Empresas y Zonas Operativas
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          20 empresas administradas en la plataforma de auditoría
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {companies.map((company) => {
          const isSelected = company.id === selectedCompanyId;
          const hasAuditors = company.auditorsCount > 0;

          return (
            <div
              key={company.id}
              onClick={() => {
                onSelectCompany(company.id);
                if (hasAuditors) {
                  onNavigateToAuditors();
                }
              }}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-blue-600/10 border-blue-500 shadow-lg shadow-blue-500/10'
                  : 'bg-[#0f1626] border-[#1b2538] hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                    {company.acronym}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    Activa
                  </span>
                </div>

                <h3 className="font-bold text-white text-sm mt-1 flex items-center gap-2">
                  {company.acronym === 'SSN' && (
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-amber-200/20 bg-amber-100/10" title="Cuy, símbolo de Nariño">
                      <CuyIcon className="h-5 w-5" />
                    </span>
                  )}
                  <span>{company.name}</span>
                </h3>

                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
                  <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>
                    {company.department} • {company.zone}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#182338] flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  {company.auditorsCount} auditores
                </span>

                <span className="text-[11px] text-sky-400 font-medium flex items-center gap-0.5 group-hover:translate-x-1 transition">
                  {hasAuditors ? 'Ver Directorio' : 'Disponible'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};


'use client';

import React from 'react';
import Image from 'next/image';
import {
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  FileDown,
  ExternalLink,
  Shield,
  Briefcase,
  DollarSign
} from 'lucide-react';
import { Auditor } from '@/types/auditor';
import { calculateTenure, formatDate, formatCurrency } from '@/lib/utils';

interface AuditorCardProps {
  auditor: Auditor;
  canViewSalary: boolean;
  onSelect: (auditor: Auditor) => void;
  onDownloadCV: (auditor: Auditor) => void;
}

export const AuditorCard: React.FC<AuditorCardProps> = ({
  auditor,
  canViewSalary,
  onSelect,
  onDownloadCV,
}) => {
  const isSpecialist = auditor.educationLevel === 'Especialista';
  const isLeadership = auditor.jobTitle.toLowerCase().includes('gerente') || auditor.jobTitle.toLowerCase().includes('coordinador');

  return (
    <div className="bg-[#0f1626] border border-[#1b2538] hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/5 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 group relative">
      {/* Top badges */}
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-sky-400 border border-blue-500/20">
            {auditor.companyAcronym}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700/60">
            CC {auditor.documentNumber}
          </span>
          {isLeadership && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              Liderazgo
            </span>
          )}
          {isSpecialist && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Especialista
            </span>
          )}
        </div>

        <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Activo
        </span>
      </div>

      {/* Main Info with Avatar */}
      <div className="flex items-start gap-4 mb-4">
        {/* Avatar redondo */}
        <div className="relative shrink-0">
          <div className="w-14 h-14 rounded-full overflow-hidden bg-[#18233a] border-2 border-[#243350] group-hover:border-sky-400 transition-all duration-300 shadow-md">
            <img
              src={auditor.photoUrl}
              alt={auditor.fullName}
              className="w-full h-full object-cover rounded-full group-hover:scale-105 transition duration-300"
            />
          </div>
        </div>

        {/* Name and Job Title */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-white text-[15px] leading-tight truncate group-hover:text-sky-300 transition">
            {auditor.fullName}
          </h3>
          <p className="text-xs font-semibold text-blue-400 mt-0.5 truncate">
            {auditor.jobTitle}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1 truncate">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{auditor.profession}</span>
          </div>
        </div>
      </div>

      {/* Metadata items */}
      <div className="space-y-2 py-3 border-y border-[#182338] my-1 text-xs">
        {/* Corporate Email */}
        <div className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition">
          <Mail className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="truncate text-[11px]">{auditor.corporateEmail}</span>
        </div>

        {/* Corporate or Personal Phone */}
        <div className="flex items-center gap-2 text-slate-400">
          <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="text-[11px]">
            {auditor.corporatePhone
              ? `Corp: ${auditor.corporatePhone}`
              : auditor.personalPhone
              ? `Cel: ${auditor.personalPhone}`
              : 'Sin teléfono registrado'}
          </span>
        </div>

        {/* Hire date & tenure */}
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span>Ingreso: {formatDate(auditor.hireDate)}</span>
          </div>
          <span className="text-slate-400 font-medium">
            {calculateTenure(auditor.hireDate)}
          </span>
        </div>
      </div>

      {/* Salario y Compensación Mensual */}
      {canViewSalary && <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#121a2d] border border-[#1e2a44] my-1">
        <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
          <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          Salario Mensual:
        </span>
        <span className="text-xs font-black text-emerald-400">
          {formatCurrency(auditor.totalSalary)}
        </span>
      </div>}

      {/* Actions */}
      <div className="flex items-center gap-2 mt-4 pt-1">
        <button
          onClick={() => onSelect(auditor)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 text-xs font-semibold border border-blue-200 hover:border-blue-300 transition duration-150 active:scale-95"
        >
          <ExternalLink className="w-3.5 h-3.5 text-blue-800" />
          <span>Ver Ficha</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDownloadCV(auditor);
          }}
          title="Descargar Hoja de Vida en PDF"
          className="px-3 py-2 rounded-xl bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-900 border border-slate-200 hover:border-blue-300 transition duration-150 active:scale-95"
        >
          <FileDown className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};


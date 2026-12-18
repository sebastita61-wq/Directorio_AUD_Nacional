'use client';

import React, { useState } from 'react';
import {
  X,
  FileDown,
  Building2,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  DollarSign,
  Cake,
  Edit3,
  CreditCard,
  Briefcase,
  Award,
  CheckCircle2
} from 'lucide-react';
import { Auditor, UserRole } from '@/types/auditor';
import { formatCurrency, formatDate, calculateAge, calculateTenure } from '@/lib/utils';

interface AuditorModalProps {
  auditor: Auditor | null;
  onClose: () => void;
  onDownloadCV: (auditor: Auditor) => void;
  onRequestChange: (auditor: Auditor) => void;
  currentRole: UserRole;
  canViewSalary: boolean;
}

export const AuditorModal: React.FC<AuditorModalProps> = ({
  auditor,
  onClose,
  onDownloadCV,
  onRequestChange,
  currentRole,
  canViewSalary,
}) => {
  const [activeTab, setActiveTab] = useState<'laboral' | 'academico' | 'contacto' | 'salario'>('laboral');

  if (!auditor) return null;

  const isDirector = currentRole === 'company_director';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="bg-[#0c1220] border border-[#1e2a42] rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* COLUMNA IZQUIERDA: FOTOGRAFÍA REAL Y PERFIL EJECUTIVO */}
        <div className="w-full md:w-72 lg:w-80 shrink-0 bg-[#0e1628] border-b md:border-b-0 md:border-r border-[#1a253c] p-6 flex flex-col justify-between">
          <div>
            {/* Fotografía ejecutiva real */}
            <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden border-2 border-[#243350] shadow-xl group mb-4 bg-[#141e33]">
              <img
                src={auditor.photoUrl}
                alt={auditor.fullName}
                className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
              />
              <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/90 text-white backdrop-blur-md shadow-md flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Activo
              </div>
              <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#0b1220]/90 text-sky-300 border border-sky-500/30 backdrop-blur-md">
                {auditor.companyAcronym}
              </div>
            </div>

            {/* Identificación del Auditor */}
            <div className="space-y-1 mb-4">
              <h3 className="text-lg font-black text-white leading-tight">
                {auditor.fullName}
              </h3>
              <p className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                {auditor.jobTitle}
              </p>
              <p className="text-xs text-slate-300">
                {auditor.profession}
              </p>
            </div>

            {/* Metadatos Rápidos */}
            <div className="space-y-2 pt-3 border-t border-[#182338] text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <CreditCard className="w-3.5 h-3.5 text-sky-400" />
                  Cédula:
                </span>
                <span className="text-white font-semibold">{auditor.documentNumber}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  Ingreso:
                </span>
                <span className="text-slate-200">{formatDate(auditor.hireDate)}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Building2 className="w-3.5 h-3.5 text-purple-400" />
                  Empresa:
                </span>
                <span className="text-slate-200 truncate max-w-[130px]">{auditor.companyName}</span>
              </div>

              {/* Salario y Escala destacados en columna izquierda */}
              {canViewSalary && <>
              <div className="flex items-center justify-between pt-2 border-t border-[#182338]">
                <span className="flex items-center gap-1.5 text-slate-300 font-semibold">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                  Salario Total:
                </span>
                <span className="text-emerald-400 font-black text-sm">
                  {formatCurrency(auditor.totalSalary)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  Escala Salarial:
                </span>
                <span className="text-amber-300 font-bold">
                  {auditor.salaryScale ? `Escala ${auditor.salaryScale}` : 'Sin escala'}
                </span>
              </div>
              </>}
            </div>
          </div>

          {/* Botón Descargar PDF */}
          <div className="mt-5 pt-4 border-t border-[#182338]">
            <button
              onClick={() => onDownloadCV(auditor)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Descargar Hoja de Vida PDF</span>
            </button>
          </div>
        </div>

        {/* COLUMNA DERECHA: INFORMACIÓN DETALLADA CON PESTAÑAS */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0c1220]">
          {/* Header de pestañas */}
          <div className="px-6 pt-5 pb-3 border-b border-[#182338] flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              {[
                { id: 'laboral', label: 'Datos Laborales' },
                { id: 'academico', label: 'Formación Académica' },
                { id: 'contacto', label: 'Contacto & Fechas' },
                ...(canViewSalary ? [{ id: 'salario', label: 'Compensación & Salario' }] : []),
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cuerpo del contenido scrolleable */}
          <div className="p-6 overflow-y-auto flex-1 space-y-4">
            {/* PESTAÑA 1: DATOS LABORALES */}
            {activeTab === 'laboral' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Cargo Oficial
                    </span>
                    <p className="text-sm font-bold text-white">{auditor.jobTitle}</p>
                    <span className="text-[11px] text-sky-400 font-medium">Asignado a zona de auditoría</span>
                  </div>

                  <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Cédula de Ciudadanía
                    </span>
                    <p className="text-sm font-bold text-white">{auditor.documentNumber}</p>
                    <span className="text-[11px] text-emerald-400 font-medium">Documento Verificado</span>
                  </div>

                  <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Fecha de Ingreso Oficial
                    </span>
                    <p className="text-sm font-bold text-white">{formatDate(auditor.hireDate)}</p>
                    <span className="text-[11px] text-sky-400 font-medium">
                      Antigüedad: {calculateTenure(auditor.hireDate)}
                    </span>
                  </div>

                  <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Próximo Periodo Vacacional
                    </span>
                    <p className="text-sm font-bold text-white">
                      {auditor.vacationDate ? formatDate(auditor.vacationDate) : 'No programadas'}
                    </p>
                    <span className="text-[11px] text-slate-400 font-medium">Periodo legal anual</span>
                  </div>
                </div>

                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Building2 className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Empresa y Zona Vinculada
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-200">{auditor.companyName}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Red Nacional de Auditoría y Control • Sigla {auditor.companyAcronym}
                  </p>
                </div>

                {/* Resumen Salarial Inmediato en Vista Laboral */}
                {canViewSalary && <div className="bg-gradient-to-r from-emerald-950/40 via-[#111929] to-[#111929] border border-emerald-500/30 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-white uppercase tracking-wider">
                        Estructura Salarial Oficial
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {auditor.salaryScale ? `Escala ${auditor.salaryScale}` : 'Sin escala fija'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-[#0b101d] p-2.5 rounded-lg border border-[#1c273e]">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Salario Básico</span>
                      <p className="text-xs font-bold text-white mt-0.5">{formatCurrency(auditor.baseSalary)}</p>
                    </div>
                    <div className="bg-[#0b101d] p-2.5 rounded-lg border border-[#1c273e]">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Rodamiento</span>
                      <p className="text-xs font-bold text-slate-300 mt-0.5">{formatCurrency(auditor.transportationAllowance)}</p>
                    </div>
                    <div className="bg-[#0b101d] p-2.5 rounded-lg border border-[#1c273e]">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Auxilio Vivienda</span>
                      <p className="text-xs font-bold text-slate-300 mt-0.5">{formatCurrency(auditor.housingAllowance)}</p>
                    </div>
                    <div className="bg-[#0b101d] p-2.5 rounded-lg border border-emerald-500/40">
                      <span className="text-[10px] text-emerald-400 uppercase font-bold block">Total Mensual</span>
                      <p className="text-xs font-black text-emerald-400 mt-0.5">{formatCurrency(auditor.totalSalary)}</p>
                    </div>
                  </div>
                </div>}
              </div>
            )}

            {/* PESTAÑA 2: FORMACIÓN ACADÉMICA */}
            {activeTab === 'academico' && (
              <div className="space-y-3.5">
                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-sky-400">
                      <GraduationCap className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Profesión Principal</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-sky-300 border border-blue-500/30">
                      Nivel: {auditor.educationLevel}
                    </span>
                  </div>
                  <p className="text-base font-bold text-white">{auditor.profession}</p>
                </div>

                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-4">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Formación Adicional / Postgrados
                  </span>
                  {auditor.additionalEducation ? (
                    <div className="flex items-center gap-2 text-emerald-400 mt-1 font-semibold text-sm">
                      <Award className="w-4 h-4 shrink-0" />
                      <span>{auditor.additionalEducation}</span>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">
                      Sin posgrados o especializaciones adicionales registradas.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* PESTAÑA 3: CONTACTO Y FECHAS */}
            {activeTab === 'contacto' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Mail className="w-3.5 h-3.5 text-sky-400" />
                    <span className="text-[10px] uppercase font-bold">Correo Corporativo</span>
                  </div>
                  <p className="text-xs font-semibold text-white break-all">{auditor.corporateEmail}</p>
                  <span className="text-[10px] text-sky-400/80">Canal oficial institucional</span>
                </div>

                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Mail className="w-3.5 h-3.5 text-purple-400" />
                    <span className="text-[10px] uppercase font-bold">Correo Personal (Directores/Jefes)</span>
                  </div>
                  <p className="text-xs font-semibold text-white break-all">
                    {auditor.personalEmail || 'No aplica / No registrado'}
                  </p>
                  <span className="text-[10px] text-slate-400">Contacto confidencial de enlace</span>
                </div>

                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[10px] uppercase font-bold">Celular Corporativo</span>
                  </div>
                  <p className="text-xs font-semibold text-white">
                    {auditor.corporatePhone || 'No asignado / Sin línea corporativa'}
                  </p>
                  <span className="text-[10px] text-emerald-400/80">Línea oficial asignada</span>
                </div>

                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Phone className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-[10px] uppercase font-bold">Celular Personal</span>
                  </div>
                  <p className="text-xs font-semibold text-white">
                    {auditor.personalPhone || 'No registrado'}
                  </p>
                  <span className="text-[10px] text-indigo-400/80">Contacto directo del colaborador</span>
                </div>

                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Calendar className="w-3.5 h-3.5 text-pink-400" />
                    <span className="text-[10px] uppercase font-bold">Fecha de Nacimiento</span>
                  </div>
                  <p className="text-xs font-semibold text-white">
                    {auditor.birthDate ? formatDate(auditor.birthDate) : 'No registrada'}
                  </p>
                  <span className="text-[10px] text-slate-400">
                    Edad calculada: {calculateAge(auditor.birthDate)} años cumplidos
                  </span>
                </div>

                <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                    <Cake className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-[10px] uppercase font-bold">Día de Cumpleaños</span>
                  </div>
                  <p className="text-xs font-semibold text-white">
                    {auditor.birthdayDay} de {auditor.birthdayMonth}
                  </p>
                  <span className="text-[10px] text-rose-400/80">
                    Calendario de bienestar corporativo
                  </span>
                </div>
              </div>
            )}

            {/* PESTAÑA 4: COMPENSACIÓN Y SALARIO (ACCESO COMPLETO) */}
            {activeTab === 'salario' && canViewSalary && (
              <div className="space-y-4">
                <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-400 font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Acceso Autorizado a Compensación
                  </span>
                  <span className="text-[11px] font-bold">Escala: {auditor.salaryScale || 'N/A'}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Salario Básico</span>
                    <p className="text-base font-bold text-white mt-1">
                      {formatCurrency(auditor.baseSalary)}
                    </p>
                  </div>

                  <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Rodamiento</span>
                    <p className="text-base font-bold text-white mt-1">
                      {formatCurrency(auditor.transportationAllowance)}
                    </p>
                  </div>

                  <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Auxilio Vivienda</span>
                    <p className="text-base font-bold text-white mt-1">
                      {formatCurrency(auditor.housingAllowance)}
                    </p>
                  </div>

                  <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3.5">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Bonificación</span>
                    <p className="text-base font-bold text-white mt-1">
                      {formatCurrency(auditor.bonus)}
                    </p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-500/30 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider">
                      Compensación Total Devengada Mensual
                    </span>
                    <p className="text-2xl font-black text-white mt-0.5">
                      {formatCurrency(auditor.totalSalary)}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 font-medium">Pago Oficial</span>
                </div>
              </div>
            )}
          </div>

          {/* Footer de Acciones */}
          <div className="p-4 border-t border-[#182338] bg-[#0c1220] flex items-center justify-between">
            {isDirector ? (
              <button
                onClick={() => onRequestChange(auditor)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#141e33] hover:bg-[#1a2845] text-slate-200 hover:text-white border border-[#223354] text-xs font-semibold transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-sky-400" />
                <span>Registrar Novedad</span>
              </button>
            ) : (
              <div />
            )}

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Cerrar Ficha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

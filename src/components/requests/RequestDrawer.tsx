'use client';

import React, { useState, useMemo, useRef } from 'react';
import {
  UserPlus,
  UserMinus,
  FileEdit,
  Building2,
  Calendar,
  UserCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  X
} from 'lucide-react';
import { ChangeRequest, UserRole } from '@/types/auditor';
import { formatDate } from '@/lib/utils';

interface RequestDrawerProps {
  requests: ChangeRequest[];
  currentRole: UserRole;
  currentCompanyName?: string;
  canViewSalary: boolean;
}

// Subcomponente: Carril Horizontal por Empresa
interface CompanyLaneProps {
  companyName: string;
  companyId: string;
  novelties: ChangeRequest[];
  onSelectNovelty: (novelty: ChangeRequest) => void;
}

const CompanyLane: React.FC<CompanyLaneProps> = ({
  companyName,
  novelties,
  onSelectNovelty,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Ordenar novedades: Izquierda = Más actuales, Derecha = Más antiguas
  const sortedNovelties = useMemo(() => {
    return [...novelties].sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
  }, [novelties]);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(checkScroll, 350);
    }
  };

  return (
    <div className="bg-[#0c1220] border border-[#1b253b] rounded-2xl p-5 mb-5 shadow-sm transition hover:border-[#223352]">
      {/* Cabecera de la Empresa (Limpia, sin subtítulo redundante y sin botones aquí) */}
      <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[#182338]">
        <div className="w-8 h-8 rounded-xl bg-blue-600/15 border border-blue-500/25 flex items-center justify-center text-sky-400 shrink-0">
          <Building2 className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <span>{companyName}</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-sky-300 border border-blue-500/20">
            {novelties.length} {novelties.length === 1 ? 'Novedad' : 'Novedades'}
          </span>
        </h3>
      </div>

      {/* Contenedor Carrusel Horizontal con Flechas de Desplazamiento sobre las tarjetas */}
      <div className="relative">
        {/* Flecha Izquierda para Desplazar */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => handleScroll('left')}
            title="Ver novedades más recientes"
            className="absolute -left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-lg bg-[#141d30] border border-[#1e2a42] hover:bg-[#1a2845] hover:border-sky-500/50 text-slate-300 hover:text-white flex items-center justify-center transition shadow-xl cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        {/* Carril de Tarjetas */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="flex gap-3.5 overflow-x-auto scroll-smooth py-1 px-1 no-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {sortedNovelties.map((novelty) => {
            const typeConfig = {
              create: {
                label: 'Nuevo Ingreso',
                icon: UserPlus,
                badgeStyle: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
                borderHover: 'hover:border-sky-500/50',
                dotColor: 'bg-sky-400',
              },
              update: {
                label: 'Modificación',
                icon: FileEdit,
                badgeStyle: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
                borderHover: 'hover:border-indigo-500/50',
                dotColor: 'bg-indigo-400',
              },
              retire: {
                label: 'Retiro',
                icon: UserMinus,
                badgeStyle: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
                borderHover: 'hover:border-rose-500/50',
                dotColor: 'bg-rose-400',
              },
            }[novelty.type];

            const TypeIcon = typeConfig.icon;
            const auditorPhoto = novelty.auditorPhotoUrl || '/photos/auditor-1.jpg';

            return (
              <div
                key={novelty.id}
                onClick={() => onSelectNovelty(novelty)}
                className={`w-[270px] sm:w-[285px] shrink-0 bg-[#101728] border border-[#1e2a44] ${typeConfig.borderHover} rounded-2xl p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-0.5 cursor-pointer group/card`}
              >
                <div>
                  {/* Fila Superior: Tipo de Novedad y Fecha */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border flex items-center gap-1.5 ${typeConfig.badgeStyle}`}
                    >
                      <TypeIcon className="w-3 h-3" />
                      <span>{typeConfig.label}</span>
                    </span>

                    {/* Fecha de la Novedad */}
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-300 bg-[#162035] px-2 py-0.5 rounded-md border border-[#223254]">
                      <Calendar className="w-3 h-3 text-sky-400" />
                      <span>{formatDate(novelty.submittedAt)}</span>
                    </div>
                  </div>

                  {/* Auditor con Fotografía Redonda, Nombre, Cargo y Escolaridad */}
                  <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                      <div className="w-13 h-13 rounded-full overflow-hidden bg-[#18233a] border-2 border-[#263756] group-hover/card:border-sky-400 transition-all shadow-md">
                        <img
                          src={auditorPhoto}
                          alt={novelty.auditorName}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                      <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#101728] ${typeConfig.dotColor}`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-white leading-tight truncate group-hover/card:text-sky-300 transition">
                        {novelty.auditorName}
                      </h4>
                      <p className="text-[11px] font-semibold text-sky-400 mt-0.5 truncate">
                        {novelty.auditorJobTitle || novelty.proposedData?.jobTitle || 'Auditor Operativo'}
                      </p>
                      <span className="text-[10px] text-slate-400 block truncate mt-0.5">
                        Escolaridad: <strong className="text-slate-300 font-medium">{novelty.proposedData?.educationLevel || 'Profesional'}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pie limpio sin nombre del revisor */}
                <div className="pt-2.5 mt-3 border-t border-[#182338] flex items-center justify-end text-[10px]">
                  <span className="text-sky-400 font-semibold group-hover/card:text-white transition flex items-center gap-0.5">
                    Ver detalle <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Flecha Derecha para Desplazar */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => handleScroll('right')}
            title="Ver novedades más antiguas"
            className="absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-lg bg-[#141d30] border border-[#1e2a42] hover:bg-[#1a2845] hover:border-sky-500/50 text-slate-300 hover:text-white flex items-center justify-center transition shadow-xl cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

// Modal de Detalle Completo de Novedad (con Fotografía Grande)
interface NoveltyModalProps {
  novelty: ChangeRequest | null;
  onClose: () => void;
  canViewSalary: boolean;
}

const NoveltyDetailModal: React.FC<NoveltyModalProps> = ({ novelty, onClose, canViewSalary }) => {
  if (!novelty) return null;

  const typeConfig = {
    create: {
      label: 'Nuevo Ingreso a la Organización',
      badgeColor: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
      icon: UserPlus,
    },
    update: {
      label: 'Modificación de Información Laboral',
      badgeColor: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
      icon: FileEdit,
    },
    retire: {
      label: 'Retiro Oficial del Auditor',
      badgeColor: 'text-rose-400 bg-rose-500/15 border-rose-500/30',
      icon: UserMinus,
    },
  }[novelty.type];

  const TypeIcon = typeConfig.icon;
  const photo = novelty.auditorPhotoUrl || '/photos/auditor-1.jpg';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="bg-[#0c1220] border border-[#1e2a42] rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="px-6 py-5 border-b border-[#182338] bg-gradient-to-r from-[#121a2d] to-[#0c1220] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border flex items-center gap-1.5 ${typeConfig.badgeColor}`}>
              <TypeIcon className="w-3.5 h-3.5" />
              <span>{typeConfig.label}</span>
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido con Fotografía Grande */}
        <div className="p-6 space-y-4">
          {/* Identificación del Auditor con Fotografía Ampliada */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-[#101728] border border-[#1b253b] rounded-2xl p-5">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-3 border-sky-400/60 shadow-xl shrink-0 bg-[#18233a]">
              <img
                src={photo}
                alt={novelty.auditorName}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div className="text-center sm:text-left flex-1 min-w-0">
              <h4 className="text-lg font-black text-white">{novelty.auditorName}</h4>
              <p className="text-xs font-bold text-sky-400 uppercase tracking-wider mt-0.5">
                {novelty.auditorJobTitle || novelty.proposedData?.jobTitle || 'Colaborador de Auditoría'}
              </p>
              <p className="text-xs text-slate-300 mt-1">
                Escolaridad: <strong className="text-white">{novelty.proposedData?.educationLevel || 'Profesional'}</strong>
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-400 mt-1.5">
                <Building2 className="w-3.5 h-3.5 text-purple-400" />
                <span>{novelty.companyName}</span>
              </div>
            </div>
          </div>

          {/* Recuadro de Observaciones / Justificación de la Novedad (Solo visible en el Modal) */}
          <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-4">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1.5">
              Observaciones y Justificación de la Novedad
            </span>
            <p className="text-xs text-slate-200 leading-relaxed font-medium">
              {novelty.reason}
            </p>
          </div>

          {/* Fecha y Registro Oficial */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Fecha del Registro
              </span>
              <p className="font-bold text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                {formatDate(novelty.submittedAt)}
              </p>
            </div>

            <div className="bg-[#121929] border border-[#1e293b] rounded-xl p-3">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Revisado y Registrado en Zona Por
              </span>
              <p className="font-bold text-white truncate" title={novelty.submittedBy}>
                {novelty.submittedBy}
              </p>
              <span className="text-[10px] text-slate-400">{novelty.submittedRole}</span>
            </div>
          </div>

          {/* Datos Propuestos / Efectivos */}
          {novelty.proposedData && Object.keys(novelty.proposedData).length > 0 && (
            <div className="bg-[#101726] border border-[#1b253b] rounded-xl p-4">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">
                Datos Modificados / Nuevos Parámetros
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {Object.entries(novelty.proposedData).filter(([key]) =>
                  canViewSalary || !['salaryScale', 'baseSalary', 'transportationAllowance', 'housingAllowance', 'bonus', 'totalSalary'].includes(key)
                ).map(([key, val]) => {
                  if (!val) return null;
                  return (
                    <div key={key} className="bg-[#0b101c] p-2 rounded-lg border border-[#182338]">
                      <span className="text-[10px] text-slate-400 capitalize block">{key}</span>
                      <span className="font-bold text-white truncate block">{String(val)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Estado de Firma */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-400 font-medium">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Novedad Registrada en el Sistema
            </span>
            <span className="text-[10px] font-bold">ID: {novelty.id}</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#182338] bg-[#0c1220] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-[#141d30] hover:bg-[#1a2845] transition cursor-pointer"
          >
            Cerrar Ficha
          </button>
        </div>
      </div>
    </div>
  );
};

export const RequestDrawer: React.FC<RequestDrawerProps> = ({
  requests,
  currentRole,
  currentCompanyName,
  canViewSalary,
}) => {
  const isSuperAdmin = currentRole === 'super_admin';

  // Estados de Filtros
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCompany, setFilterCompany] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedNovelty, setSelectedNovelty] = useState<ChangeRequest | null>(null);

  // Lista única de empresas con novedades
  const companiesWithNovelties = useMemo(() => {
    const map = new Map<string, string>();
    requests.forEach((r) => {
      map.set(r.companyId, r.companyName);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [requests]);

  // Filtrado general de novedades
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      // Filtro por tipo
      if (filterType !== 'all' && req.type !== filterType) {
        return false;
      }
      // Filtro por empresa
      if (filterCompany !== 'all' && req.companyId !== filterCompany) {
        return false;
      }
      // Búsqueda en texto libre
      if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase();
        const matchName = req.auditorName.toLowerCase().includes(term);
        const matchReason = req.reason.toLowerCase().includes(term);
        const matchCompany = req.companyName.toLowerCase().includes(term);
        return matchName || matchReason || matchCompany;
      }
      return true;
    });
  }, [requests, filterType, filterCompany, searchTerm]);

  // Agrupación por Empresa para crear los carriles horizontales
  const groupedByCompany = useMemo(() => {
    const groups: Record<string, { companyName: string; items: ChangeRequest[] }> = {};

    filteredRequests.forEach((req) => {
      if (!groups[req.companyId]) {
        groups[req.companyId] = {
          companyName: req.companyName,
          items: [],
        };
      }
      groups[req.companyId].items.push(req);
    });

    return groups;
  }, [filteredRequests]);

  const totalGroups = Object.keys(groupedByCompany).length;

  return (
    <div className="space-y-6">
      {/* ENCABEZADO PRINCIPAL DE LA VISTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {isSuperAdmin ? 'Historial y Últimas Novedades de la Red' : 'Novedades de la Zona'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isSuperAdmin
              ? 'Monitoreo consolidado nacional organizado por empresa en tarjetas cronológicas'
              : `Registro oficial de cambios reportados para ${currentCompanyName || 'la zona asignada'}`}
          </p>
        </div>

        {/* Contador de Novedades */}
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-500/10 text-sky-400 border border-blue-500/20 flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{filteredRequests.length} Novedades Registradas</span>
          </span>
        </div>
      </div>

      {/* BARRA DE FILTROS SUPERIORES */}
      <div className="bg-[#0f1626] border border-[#1b2538] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        {/* Filtro por Tipo */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mr-1">
            <Filter className="w-3 h-3 text-sky-400" />
            Tipo:
          </span>
          {[
            { id: 'all', label: 'Todas' },
            { id: 'create', label: 'Nuevos Ingresos' },
            { id: 'update', label: 'Modificaciones' },
            { id: 'retire', label: 'Retiros' },
          ].map((chip) => (
            <button
              key={chip.id}
              onClick={() => setFilterType(chip.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                filterType === chip.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-[#121929] text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Filtro por Empresa (Exclusivo Super Admin) */}
        {isSuperAdmin && companiesWithNovelties.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider hidden sm:inline">
              Empresa:
            </span>
            <select
              value={filterCompany}
              onChange={(e) => setFilterCompany(e.target.value)}
              className="bg-[#121929] border border-[#1e2a42] rounded-xl px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="all">Todas las Empresas ({companiesWithNovelties.length})</option>
              {companiesWithNovelties.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Buscador de Colaborador */}
        <div className="relative min-w-[200px] flex-1 max-w-xs">
          <div className="flex items-center gap-2 bg-[#121929] border border-[#1e2a42] rounded-xl px-3 py-1.5 focus-within:border-blue-500 transition">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Buscar colaborador o motivo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full"
            />
          </div>
        </div>
      </div>

      {/* FEED DE CARRILES POR EMPRESA */}
      {totalGroups === 0 ? (
        <div className="bg-[#0c1220] border border-[#1b253b] rounded-3xl p-16 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">No se encontraron novedades</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            No hay registros de ingresos, retiros o modificaciones que coincidan con los filtros seleccionados.
          </p>
          <button
            onClick={() => {
              setFilterType('all');
              setFilterCompany('all');
              setSearchTerm('');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition cursor-pointer"
          >
            Restablecer Filtros
          </button>
        </div>
      ) : (
        <div>
          {Object.entries(groupedByCompany).map(([companyId, group]) => (
            <CompanyLane
              key={companyId}
              companyId={companyId}
              companyName={group.companyName}
              novelties={group.items}
              onSelectNovelty={setSelectedNovelty}
            />
          ))}
        </div>
      )}

      {/* MODAL DETALLE DE NOVEDAD */}
      <NoveltyDetailModal
        novelty={selectedNovelty}
        onClose={() => setSelectedNovelty(null)}
        canViewSalary={canViewSalary}
      />
    </div>
  );
};

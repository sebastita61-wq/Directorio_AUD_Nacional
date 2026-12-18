'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  Filter,
  Building2,
  GraduationCap,
  FileSpreadsheet,
  PlusCircle
} from 'lucide-react';
import { Auditor, Company, ChangeRequest, MetricSummary } from '@/types/auditor';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { MetricCards } from '@/components/dashboard/MetricCards';
import { KpiDetailModal, KpiType } from '@/components/dashboard/KpiDetailModal';
import { AuditorCard } from '@/components/auditors/AuditorCard';
import { AuditorModal } from '@/components/auditors/AuditorModal';
import { RequestModal } from '@/components/requests/RequestModal';
import { RequestDrawer } from '@/components/requests/RequestDrawer';
import { AnalyticsView } from '@/components/dashboard/AnalyticsView';
import { CompaniesView } from '@/components/companies/CompaniesView';
import { SecurityView } from '@/components/security/SecurityView';
import { generateAuditorCV } from '@/lib/pdf-generator';
import { exportAuditorsToExcel } from '@/lib/excel-export';
import { useAuth } from '@/context/AuthContext';
import { fetchDirectoryFromDb, saveNoveltyToDb } from '@/services/auditorService';

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  // Proteger la ruta: si no hay sesión activa, redirigir al login
  useEffect(() => {
    if (!isLoading && !user) {
      window.location.href = '/login';
    }
  }, [user, isLoading]);

  // Estado general
  const [currentTab, setCurrentTab] = useState<string>('directorio');
  const currentRole = user?.role ?? 'viewer';
  const isCentralRole = currentRole === 'super_admin';
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('comp-01');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Filtros específicos
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterEducation, setFilterEducation] = useState<string>('all');

  // Datos reactivos
  const [auditors, setAuditors] = useState<Auditor[]>([]);
  const [novelties, setNovelties] = useState<ChangeRequest[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  // Modales
  const [selectedAuditor, setSelectedAuditor] = useState<Auditor | null>(null);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState<boolean>(false);
  const [auditorForRequest, setAuditorForRequest] = useState<Auditor | null>(null);
  const [selectedKpi, setSelectedKpi] = useState<KpiType>(null);

  // Cargar datos desde la API del servidor conectada a PostgreSQL local
  useEffect(() => {
    if (isLoading || !user) return;
    async function loadFromDb() {
      try {
        const data = await fetchDirectoryFromDb();
        setCompanies(data.companies);
        setAuditors(data.auditors);
        setNovelties(data.novelties);
      } catch (err) {
        console.error('Error al cargar los datos de PostgreSQL:', err);
      }
    }
    loadFromDb();
  }, [isLoading, user]);

  // Sincronizar rol y empresa con el usuario autenticado
  useEffect(() => {
    if (user) {
      if (user.role === 'company_director' || user.role === 'viewer') {
        setSelectedCompanyId(user.companyId || 'comp-01');
        if (currentTab === 'empresas' || currentTab === 'seguridad') {
          setCurrentTab('directorio');
        }
      }
    }
  }, [user, currentTab]);

  // Registro de Novedades (Directores de Zona registran; NO requiere aprobación)
  const handleCreateNovelty = async (newNovelty: ChangeRequest): Promise<boolean> => {
    const saved = await saveNoveltyToDb(newNovelty);
    if (!saved) return false;

    const privateSalaryFields = new Set(['salaryScale', 'baseSalary', 'transportationAllowance', 'housingAllowance', 'bonus', 'totalSalary']);
    const safeNovelty = user?.canViewSalary ? newNovelty : {
      ...newNovelty,
      proposedData: Object.fromEntries(Object.entries(newNovelty.proposedData || {}).filter(([key]) => !privateSalaryFields.has(key))),
    } as ChangeRequest;
    setNovelties((prev) => [safeNovelty, ...prev]);

    // Aplicar novedad de inmediato a la base operativa
    if (newNovelty.type === 'create') {
      const proposed = newNovelty.proposedData || {};
      const companyObj = companies.find((c) => c.id === newNovelty.companyId);
      const companyAcronym = companyObj?.acronym || 'SSN';
      const newAuditor: Auditor = {
        id: newNovelty.auditorId || `aud-${Date.now().toString().slice(-4)}`,
        companyId: newNovelty.companyId,
        companyName: newNovelty.companyName,
        companyAcronym,
        documentNumber: proposed.documentNumber || `1085${Math.floor(100000 + Math.random() * 900000)}`,
        fullName: newNovelty.auditorName,
        jobTitle: proposed.jobTitle || newNovelty.auditorJobTitle || 'Analista',
        corporateEmail: proposed.corporateEmail || `${newNovelty.auditorName.toLowerCase().replace(/\s+/g, '.')}@supergirosnarino.co`,
        personalEmail: proposed.personalEmail || null,
        corporatePhone: proposed.corporatePhone || null,
        personalPhone: proposed.personalPhone || null,
        profession: proposed.profession || 'Auditor',
        additionalEducation: proposed.additionalEducation || null,
        educationLevel: proposed.educationLevel || 'Profesional',
        birthDate: proposed.birthDate || '1995-05-15',
        hireDate: proposed.hireDate || new Date().toISOString().split('T')[0],
        vacationDate: proposed.vacationDate || null,
        birthdayDay: proposed.birthdayDay || 15,
        birthdayMonth: proposed.birthdayMonth || 'Mayo',
        salaryScale: proposed.salaryScale || 'Nivel Operativo',
        baseSalary: Number(proposed.baseSalary) || 2800000,
        transportationAllowance: Number(proposed.transportationAllowance) || 0,
        housingAllowance: Number(proposed.housingAllowance) || 0,
        bonus: Number(proposed.bonus) || 0,
        totalSalary: Number(proposed.totalSalary) || (Number(proposed.baseSalary) || 2800000),
        status: 'active',
        photoUrl: newNovelty.auditorPhotoUrl || '/photos/auditor-1.jpg',
        gender: proposed.gender || 'M',
      };
      setAuditors((prev) => [newAuditor, ...prev]);
    } else if (newNovelty.type === 'update' && newNovelty.auditorId && newNovelty.proposedData) {
      const salaryKeys: (keyof Auditor)[] = ['baseSalary', 'transportationAllowance', 'housingAllowance', 'bonus'];
      const salaryChanged = salaryKeys.some((key) => Object.prototype.hasOwnProperty.call(newNovelty.proposedData, key));
      setAuditors((prev) => prev.map((a) => {
        if (a.id !== newNovelty.auditorId) return a;
        const updated = { ...a, ...safeNovelty.proposedData };
        return salaryChanged && user?.canViewSalary ? { ...updated, totalSalary: updated.baseSalary + updated.transportationAllowance + updated.housingAllowance + updated.bonus } : updated;
      }));
    } else if (newNovelty.type === 'retire' && newNovelty.auditorId) {
      setAuditors((prev) =>
        prev.map((a) => (a.id === newNovelty.auditorId ? { ...a, status: 'inactive' } : a))
      );
    }
    return true;
  };

  // Filtrado de auditores según rol y zona
  const filteredAuditors = useMemo(() => {
    return auditors.filter((auditor) => {
      // Regla estricta: Directores solo ven su zona asignada
      if (!isCentralRole) {
        const directorCompany = user?.companyId || 'comp-01';
        if (auditor.companyId !== directorCompany) return false;
      } else {
        // Super Admin puede ver todas o filtrar por empresa
        if (selectedCompanyId !== 'all' && auditor.companyId !== selectedCompanyId) {
          return false;
        }
      }

      // Filtro por cargo
      if (filterRole !== 'all') {
        if (filterRole === 'Gerente' && !auditor.jobTitle.toLowerCase().includes('gerente')) return false;
        if (filterRole === 'Coordinadora' && !auditor.jobTitle.toLowerCase().includes('coordinador')) return false;
        if (filterRole === 'Analista' && !auditor.jobTitle.toLowerCase().includes('analista')) return false;
      }

      // Filtro por educación
      if (filterEducation !== 'all' && auditor.educationLevel !== filterEducation) {
        return false;
      }

      // Búsqueda en texto libre
      if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase();
        const matchName = auditor.fullName.toLowerCase().includes(term);
        const matchTitle = auditor.jobTitle.toLowerCase().includes(term);
        const matchDoc = auditor.documentNumber.includes(term);
        const matchProf = auditor.profession.toLowerCase().includes(term);
        const matchEmail = auditor.corporateEmail.toLowerCase().includes(term);
        return matchName || matchTitle || matchDoc || matchProf || matchEmail;
      }

      return true;
    });
  }, [auditors, selectedCompanyId, filterRole, filterEducation, searchTerm, currentRole, user, isCentralRole]);

  // Novedades visibles según rol
  const visibleNovelties = useMemo(() => {
    if (!isCentralRole) {
      const directorCompany = user?.companyId || 'comp-01';
      return novelties.filter((n) => n.companyId === directorCompany);
    }
    // Super Admin ve todas las novedades consolidadas
    return novelties;
  }, [novelties, currentRole, user, isCentralRole]);

  // Métricas para el resumen superior
  const metrics: MetricSummary = useMemo(() => {
    const active = filteredAuditors.filter((a) => a.status === 'active').length;
    const coords = filteredAuditors.filter(
      (a) =>
        a.jobTitle.toLowerCase().includes('gerente') ||
        a.jobTitle.toLowerCase().includes('coordinador')
    ).length;
    const specs = filteredAuditors.filter((a) => a.educationLevel === 'Especialista').length;

    return {
      totalAuditors: filteredAuditors.length,
      activeAuditors: active,
      coordinatorsAndManagers: coords,
      specialistsCount: specs,
      totalNovelties: visibleNovelties.length,
      birthdaysThisMonth: 3,
    };
  }, [filteredAuditors, visibleNovelties]);

  const selectedCompany = companies.find((c) => c.id === selectedCompanyId);
  const companyTitle =
    currentRole === 'company_director'
      ? selectedCompany?.name || 'Mi Zona Asignada'
      : selectedCompanyId === 'all'
      ? 'Red 20 Empresas Nacionales'
      : selectedCompany?.name || 'Zona Operativa';

  const handleExportExcel = () => {
    exportAuditorsToExcel(
      filteredAuditors,
      Boolean(user?.canViewSalary),
      companyTitle
    );
  };

  const isDirector = currentRole === 'company_director';

  if (isLoading || !user) {
    return <main className="min-h-screen bg-transparent flex items-center justify-center text-sm text-slate-600">Verificando sesión…</main>;
  }

  return (
    <div className="dashboard-shell flex min-h-screen text-slate-100 antialiased font-sans">
      {/* SIDEBAR DE NAVEGACIÓN */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        noveltiesCount={visibleNovelties.length}
        currentRole={currentRole}
      />

      {/* CONTENEDOR PRINCIPAL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* ENCABEZADO SUPERIOR */}
        <Header
          companies={companies}
          selectedCompanyId={selectedCompanyId}
          onSelectCompany={setSelectedCompanyId}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          currentRole={currentRole}
        />

        {/* CONTENIDO PRINCIPAL */}
        <main className="flex-1 p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {/* VISTA 1: DIRECTORIO PRINCIPAL */}
          {currentTab === 'directorio' && (
            <div>
              {/* TÍTULO DE LA PÁGINA */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-400 mb-1">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{companyTitle}</span>
                  </div>
                  <h1 className="text-2xl font-black text-white tracking-tight">
                    Directorio de Auditores
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportExcel}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141d30] hover:bg-[#1a2742] text-slate-200 hover:text-white text-xs font-semibold border border-[#223252] hover:border-emerald-500/40 transition shadow-sm cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    <span>Descargar Excel ({filteredAuditors.length})</span>
                  </button>

                  {/* Botón "+ Nueva Novedad": exclusivo para Directores de Zona */}
                  {isDirector && (
                    <button
                      onClick={() => {
                        setAuditorForRequest(null);
                        setIsRequestModalOpen(true);
                      }}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition active:scale-95 cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Nueva Novedad</span>
                    </button>
                  )}
                </div>
              </div>

              {/* TARJETAS DE INDICADORES (KPIs) */}
              <MetricCards
                metrics={metrics}
                selectedCompanyName={companyTitle}
                onSelectKpi={setSelectedKpi}
              />

              {/* BARRA DE FILTROS RÁPIDOS */}
              <div className="bg-[#0f1626] border border-[#1b2538] rounded-2xl p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mr-1">
                    <Filter className="w-3 h-3 text-sky-400" />
                    Cargo:
                  </span>
                  {[
                    { id: 'all', label: 'Todos' },
                    { id: 'Analista', label: 'Analistas' },
                    { id: 'Coordinadora', label: 'Coordinadores' },
                    { id: 'Gerente', label: 'Gerentes' },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      onClick={() => setFilterRole(chip.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                        filterRole === chip.id
                          ? 'bg-blue-600 text-white font-semibold shadow-sm'
                          : 'bg-[#121929] text-slate-300 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mr-1">
                    <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
                    Nivel:
                  </span>
                  {[
                    { id: 'all', label: 'Todos' },
                    { id: 'Profesional', label: 'Profesional' },
                    { id: 'Especialista', label: 'Especialista' },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      onClick={() => setFilterEducation(chip.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                        filterEducation === chip.id
                          ? 'bg-purple-600 text-white font-semibold shadow-sm'
                          : 'bg-[#121929] text-slate-300 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <div className="text-xs font-semibold text-slate-400">
                  Mostrando <strong className="text-white">{filteredAuditors.length}</strong> colaboradores
                </div>
              </div>

              {/* GRID DE AUDITORES */}
              {filteredAuditors.length === 0 ? (
                <div className="bg-[#0f1626] border border-[#1b2538] rounded-3xl p-16 text-center">
                  <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <h3 className="text-base font-bold text-white">No se encontraron auditores</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    No hay colaboradores que coincidan con los filtros seleccionados o la zona activa.
                  </p>
                  <button
                    onClick={() => {
                      setFilterRole('all');
                      setFilterEducation('all');
                      setSearchTerm('');
                    }}
                    className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition cursor-pointer"
                  >
                    Restablecer Filtros
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5">
                  {filteredAuditors.map((auditor) => (
                    <AuditorCard
                      key={auditor.id}
                      auditor={auditor}
                      canViewSalary={Boolean(user?.canViewSalary)}
                      onSelect={(aud) => setSelectedAuditor(aud)}
                      onDownloadCV={(aud) => generateAuditorCV(aud, Boolean(user?.canViewSalary))}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* VISTA 2: HISTORIAL Y ÚLTIMAS NOVEDADES */}
          {currentTab === 'novedades' && (
            <RequestDrawer
              requests={visibleNovelties}
              currentRole={currentRole}
              currentCompanyName={companyTitle}
              canViewSalary={Boolean(user?.canViewSalary)}
            />
          )}

          {/* VISTA 3: INDICADORES Y REPORTES */}
          {currentTab === 'indicadores' && (
            <AnalyticsView
              auditors={filteredAuditors}
              companies={companies}
              canViewSalary={Boolean(user?.canViewSalary)}
            />
          )}

          {/* VISTA 4: RED DE 20 EMPRESAS (SOLO SUPER ADMIN) */}
          {currentTab === 'empresas' && isCentralRole && (
            <CompaniesView
              companies={companies}
              selectedCompanyId={selectedCompanyId}
              onSelectCompany={setSelectedCompanyId}
              onNavigateToAuditors={() => setCurrentTab('directorio')}
            />
          )}

          {/* VISTA 5: SEGURIDAD (SOLO SUPER ADMIN) */}
          {currentTab === 'seguridad' && currentRole === 'super_admin' && (
            <SecurityView currentRole={currentRole} />
          )}
        </main>
      </div>

      {/* MODAL DETALLE DE INDICADOR KPI */}
      <KpiDetailModal
        kpiType={selectedKpi}
        onClose={() => setSelectedKpi(null)}
        auditors={filteredAuditors}
        novelties={visibleNovelties}
        companyName={companyTitle}
      />

      {/* MODAL DETALLE DEL AUDITOR */}
      <AuditorModal
        auditor={selectedAuditor}
        onClose={() => setSelectedAuditor(null)}
        onDownloadCV={(aud) => generateAuditorCV(aud, Boolean(user?.canViewSalary))}
        onRequestChange={(aud) => {
          setSelectedAuditor(null);
          setAuditorForRequest(aud);
          setIsRequestModalOpen(true);
        }}
        currentRole={currentRole}
        canViewSalary={Boolean(user?.canViewSalary)}
      />

      {/* MODAL REGISTRAR NUEVA NOVEDAD (SOLO PARA DIRECTORES) */}
      <RequestModal
        isOpen={isRequestModalOpen}
        onClose={() => {
          setIsRequestModalOpen(false);
          setAuditorForRequest(null);
        }}
        onBackToAuditor={() => {
          setIsRequestModalOpen(false);
          setSelectedAuditor(auditorForRequest);
          setAuditorForRequest(null);
        }}
        onSubmit={handleCreateNovelty}
        companies={companies}
        auditors={auditors}
        selectedAuditor={auditorForRequest}
        currentCompanyId={user?.companyId || 'comp-01'}
        directorName={user?.fullName || 'Jose M. Pantoja'}
        directorId={user?.id}
        canViewSalary={Boolean(user?.canViewSalary)}
      />
    </div>
  );
}

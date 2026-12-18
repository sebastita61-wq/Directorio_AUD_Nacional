'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  UserPlus,
  UserMinus,
  FileEdit,
  CheckCircle2,
  Building2,
  Upload,
  Camera,
  FileText,
  ZoomIn,
  MoveVertical,
  MoveHorizontal,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  DollarSign,
  Briefcase,
  GraduationCap,
  User,
  Mail,
  Phone,
  Calendar,
  RotateCcw,
  Check,
  AlertCircle
} from 'lucide-react';
import { Auditor, Company, NoveltyType, EducationLevel } from '@/types/auditor';

interface RequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (noveltyData: any) => Promise<boolean> | boolean;
  companies: Company[];
  auditors?: Auditor[];
  selectedAuditor?: Auditor | null;
  currentCompanyId?: string;
  directorName?: string;
  directorId?: string;
  canViewSalary?: boolean;
  onBackToAuditor?: () => void;
}

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export const RequestModal: React.FC<RequestModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  companies,
  auditors = [],
  selectedAuditor,
  currentCompanyId,
  directorName = 'Director de Zona',
  directorId,
  canViewSalary = false,
  onBackToAuditor,
}) => {
  const [noveltyType, setNoveltyType] = useState<NoveltyType>(
    selectedAuditor ? 'update' : 'create'
  );

  // Paso activo para el wizard de "Nuevo Ingreso" (1 a 5)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const visibleSteps = canViewSalary ? [1, 2, 3, 4, 5] : [1, 2, 4, 5];
  const [stepError, setStepError] = useState<string | null>(null);
  const [modificationSection, setModificationSection] = useState(0);
  const [salaryChanges, setSalaryChanges] = useState<Partial<Pick<Auditor, 'salaryScale' | 'baseSalary' | 'transportationAllowance' | 'housingAllowance' | 'bonus'>>>({});
  const modificationSections = ['Cargo y formación', 'Datos de contacto', 'Salario y beneficios', 'Justificación'];

  // Empresa establecida por contexto
  const effectiveCompanyId = currentCompanyId || selectedAuditor?.companyId || 'comp-01';
  const currentCompany = companies.find((c) => c.id === effectiveCompanyId) || companies[0];

  // Auditores disponibles de la empresa para selección en Modificación y Retiro
  const companyAuditors = auditors.filter(
    (a) => a.companyId === effectiveCompanyId && a.status === 'active'
  );

  // Auditor seleccionado para Modificación o Retiro
  const [selectedAuditorId, setSelectedAuditorId] = useState<string>(
    selectedAuditor?.id || companyAuditors[0]?.id || ''
  );

  // --- PASO 1: DATOS PERSONALES ---
  const [documentNumber, setDocumentNumber] = useState<string>('');
  const [fullName, setFullName] = useState<string>(selectedAuditor?.fullName || '');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [birthDate, setBirthDate] = useState<string>('1995-05-15');
  const [corporateEmail, setCorporateEmail] = useState<string>('');
  const [personalEmail, setPersonalEmail] = useState<string>('');
  const [corporatePhone, setCorporatePhone] = useState<string>('');
  const [personalPhone, setPersonalPhone] = useState<string>('');

  // --- PASO 2: DATOS LABORALES Y EDUCACIÓN ---
  const [jobTitle, setJobTitle] = useState<string>(selectedAuditor?.jobTitle || 'Analista');
  const [profession, setProfession] = useState<string>(selectedAuditor?.profession || '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    selectedAuditor?.educationLevel || 'Profesional'
  );
  const [additionalEducation, setAdditionalEducation] = useState<string>('');
  const [hireDate, setHireDate] = useState<string>('2026-11-01');
  const [vacationDate, setVacationDate] = useState<string>('');

  // --- PASO 3: ESTRUCTURA SALARIAL ---
  const [baseSalary, setBaseSalary] = useState<number>(2800000);
  const [salaryScale, setSalaryScale] = useState<string>('Nivel Operativo');
  const [transportationAllowance, setTransportationAllowance] = useState<number>(0);
  const [housingAllowance, setHousingAllowance] = useState<number>(0);
  const [bonus, setBonus] = useState<number>(0);

  // --- PASO 4: FOTO Y HOJA DE VIDA ---
  const [photoUrl, setPhotoUrl] = useState<string>(selectedAuditor?.photoUrl || '');
  const [photoZoom, setPhotoZoom] = useState<number>(1.0);
  const [photoPosY, setPhotoPosY] = useState<number>(50); // 0 a 100%
  const [photoPosX, setPhotoPosX] = useState<number>(50); // 0 a 100%
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Archivo PDF (Máximo 10 MB)
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfFileSize, setPdfFileSize] = useState<string | null>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // --- PASO 5: JUSTIFICACIÓN / RETIRO / MODIFICACIÓN ---
  const [reason, setReason] = useState<string>('');
  const [retireDate, setRetireDate] = useState<string>('2026-11-01');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Inicializar fechas dinámicas del cliente
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setHireDate(today);
    setRetireDate(today);
  }, []);

  // Sincronizar cuando cambia selectedAuditor prop
  useEffect(() => {
    if (selectedAuditor) {
      setSelectedAuditorId(selectedAuditor.id);
      setFullName(selectedAuditor.fullName);
      setJobTitle(selectedAuditor.jobTitle);
      setProfession(selectedAuditor.profession);
      setEducationLevel(selectedAuditor.educationLevel);
      setAdditionalEducation(selectedAuditor.additionalEducation || '');
      setDocumentNumber(selectedAuditor.documentNumber);
      setCorporateEmail(selectedAuditor.corporateEmail);
      setPersonalEmail(selectedAuditor.personalEmail || '');
      setCorporatePhone(selectedAuditor.corporatePhone || '');
      setPersonalPhone(selectedAuditor.personalPhone || '');
      setBaseSalary(selectedAuditor.baseSalary);
      setSalaryScale(selectedAuditor.salaryScale || '');
      setTransportationAllowance(selectedAuditor.transportationAllowance);
      setHousingAllowance(selectedAuditor.housingAllowance);
      setBonus(selectedAuditor.bonus);
      setPhotoUrl(selectedAuditor.photoUrl);
      setSalaryChanges({});
      setModificationSection(0);
      setNoveltyType('update');
    }
  }, [selectedAuditor]);

  useEffect(() => {
    if (isOpen && !selectedAuditor) {
      setNoveltyType('create');
      setCurrentStep(1);
      setModificationSection(0);
      setSalaryChanges({});
    }
  }, [isOpen, selectedAuditor]);

  // Si cambia el auditor seleccionado en el dropdown de modificación / retiro
  const handleAuditorChange = (audId: string) => {
    setSelectedAuditorId(audId);
    const aud = companyAuditors.find((a) => a.id === audId);
    if (aud) {
      setFullName(aud.fullName);
      setJobTitle(aud.jobTitle);
      setProfession(aud.profession);
      setEducationLevel(aud.educationLevel);
      setAdditionalEducation(aud.additionalEducation || '');
      setDocumentNumber(aud.documentNumber);
      setCorporateEmail(aud.corporateEmail);
      setPersonalEmail(aud.personalEmail || '');
      setCorporatePhone(aud.corporatePhone || '');
      setPersonalPhone(aud.personalPhone || '');
      setBaseSalary(aud.baseSalary);
      setSalaryScale(aud.salaryScale || '');
      setTransportationAllowance(aud.transportationAllowance);
      setHousingAllowance(aud.housingAllowance);
      setBonus(aud.bonus);
      setPhotoUrl(aud.photoUrl);
      setSalaryChanges({});
      setModificationSection(0);
    }
  };

  const changeModificationSection = (direction: -1 | 1) => {
    setStepError(null);
    setModificationSection((current) => Math.max(0, Math.min(modificationSections.length - 1, current + direction)));
  };

  // Cálculo en vivo del salario total
  const totalSalary = Number(baseSalary || 0) + Number(transportationAllowance || 0) + Number(housingAllowance || 0) + Number(bonus || 0);

  // Formato COP moneda colombiana
  const formatCOP = (val: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Manejador de carga de archivo de foto
  const handlePhotoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido (JPG, PNG o WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setPhotoUrl(event.target.result as string);
        setPhotoZoom(1.0);
        setPhotoPosY(50);
        setPhotoPosX(50);
        setStepError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Manejador de carga de PDF (Máx. 10 MB)
  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      alert('Por favor selecciona un documento en formato PDF.');
      return;
    }

    const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 Megas
    if (file.size > MAX_PDF_BYTES) {
      alert('El archivo PDF supera el tamaño máximo permitido de 10 MB. Por favor sube un documento más liviano.');
      return;
    }

    setPdfFileName(file.name);
    setPdfFileSize((file.size / (1024 * 1024)).toFixed(2) + ' MB');
  };

  // Generador de imagen recortada y ajustada mediante canvas para guardar en auditor
  const renderCroppedImage = async (): Promise<string> => {
    if (!photoUrl) return '';
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const targetW = 600;
          const targetH = 750; // proporción 4:5
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(photoUrl);
            return;
          }

          // Rellenar fondo corporativo oscuro si hay márgenes
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, targetW, targetH);

          const imgAspect = img.width / img.height;
          const targetAspect = targetW / targetH;

          let renderW = targetW * photoZoom;
          let renderH = (targetW * photoZoom) / imgAspect;

          if (imgAspect < targetAspect) {
            renderH = targetH * photoZoom;
            renderW = targetH * photoZoom * imgAspect;
          }

          const offsetX = (targetW - renderW) * (photoPosX / 100);
          const offsetY = (targetH - renderH) * (photoPosY / 100);

          ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
          resolve(canvas.toDataURL('image/jpeg', 0.90));
        } catch (e) {
          resolve(photoUrl);
        }
      };
      img.onerror = () => resolve(photoUrl);
      img.src = photoUrl;
    });
  };

  // Validación de pasos para "Nuevo Ingreso"
  const validateStep = (step: number): boolean => {
    setStepError(null);
    if (step === 1) {
      if (!fullName.trim()) {
        setStepError('Por favor ingresa el nombre completo del colaborador.');
        return false;
      }
      if (!documentNumber.trim()) {
        setStepError('Por favor ingresa el número de documento / cédula.');
        return false;
      }
      if (!corporateEmail.trim()) {
        setStepError('Por favor ingresa el correo corporativo.');
        return false;
      }
    } else if (step === 2) {
      if (!jobTitle.trim()) {
        setStepError('Por favor indica el cargo del auditor.');
        return false;
      }
      if (!profession.trim()) {
        setStepError('Por favor indica la profesión base.');
        return false;
      }
    } else if (step === 3) {
      if (!baseSalary || baseSalary <= 0) {
        setStepError('Por favor asigna un salario básico válido.');
        return false;
      }
    } else if (step === 4) {
      if (!photoUrl) {
        setStepError('La fotografía oficial del auditor es obligatoria. Por favor sube una imagen de tu equipo.');
        return false;
      }
    } else if (step === 5) {
      if (!reason.trim()) {
        setStepError('Por favor escribe la justificación o detalle del registro.');
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      const currentIndex = visibleSteps.indexOf(currentStep);
      setCurrentStep(visibleSteps[Math.min(currentIndex + 1, visibleSteps.length - 1)]);
    }
  };

  const handlePrevStep = () => {
    setStepError(null);
    const currentIndex = visibleSteps.indexOf(currentStep);
    setCurrentStep(visibleSteps[Math.max(currentIndex - 1, 0)]);
  };

  // Envío final
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (noveltyType === 'create') {
      if (!validateStep(5)) return;
    } else {
      if (!reason.trim()) {
        setStepError('Por favor escribe el motivo o justificación de la novedad.');
        if (noveltyType === 'update') setModificationSection(3);
        return;
      }
    }
    const targetAuditor = companyAuditors.find((a) => a.id === selectedAuditorId) || selectedAuditor;
    let updateData: Partial<Auditor> = {};

    if (noveltyType === 'update') {
      if (!targetAuditor) {
        setStepError('Selecciona el colaborador que deseas modificar.');
        return;
      }
      if (!corporateEmail.trim()) {
        setStepError('El correo corporativo es obligatorio.');
        setModificationSection(1);
        return;
      }
      const addIfChanged = <K extends keyof Auditor>(key: K, value: Auditor[K], previous: Auditor[K]) => {
        const currentValue = typeof value === 'string' ? value.trim() : value;
        const previousValue = typeof previous === 'string' ? previous.trim() : previous;
        if (currentValue !== previousValue) updateData[key] = currentValue as Auditor[K];
      };
      const nullableText = (value: string) => value.trim() || null;
      addIfChanged('jobTitle', jobTitle, targetAuditor.jobTitle);
      addIfChanged('profession', profession, targetAuditor.profession);
      addIfChanged('educationLevel', educationLevel, targetAuditor.educationLevel);
      addIfChanged('additionalEducation', nullableText(additionalEducation), targetAuditor.additionalEducation);
      addIfChanged('corporateEmail', corporateEmail.trim(), targetAuditor.corporateEmail);
      addIfChanged('personalEmail', nullableText(personalEmail), targetAuditor.personalEmail);
      addIfChanged('corporatePhone', nullableText(corporatePhone), targetAuditor.corporatePhone);
      addIfChanged('personalPhone', nullableText(personalPhone), targetAuditor.personalPhone);

      if (canViewSalary) {
        addIfChanged('salaryScale', nullableText(salaryScale), targetAuditor.salaryScale);
        addIfChanged('baseSalary', baseSalary, targetAuditor.baseSalary);
        addIfChanged('transportationAllowance', transportationAllowance, targetAuditor.transportationAllowance);
        addIfChanged('housingAllowance', housingAllowance, targetAuditor.housingAllowance);
        addIfChanged('bonus', bonus, targetAuditor.bonus);
      } else {
        for (const [key, value] of Object.entries(salaryChanges)) {
          if (value !== undefined) (updateData as Record<string, unknown>)[key] = value;
        }
      }
      if (Object.keys(updateData).length === 0) {
        setStepError('No detecté cambios. Modifica al menos un campo antes de registrar la novedad.');
        return;
      }
    }

    setIsSubmitting(true);

    // La foto solo requiere procesamiento durante un ingreso nuevo.
    let finalPhoto = noveltyType === 'create' ? photoUrl : (targetAuditor?.photoUrl || photoUrl);
    if (noveltyType === 'create') {
      try { finalPhoto = await renderCroppedImage(); } catch { finalPhoto = photoUrl; }
    }

    const birthMonthIndex = birthDate ? parseInt(birthDate.split('-')[1], 10) - 1 : 4;
    const birthdayDay = birthDate ? parseInt(birthDate.split('-')[2], 10) : 15;
    const birthdayMonth = MONTH_NAMES[birthMonthIndex] || 'Mayo';

    const noveltyPayload = {
      id: `nov-${Date.now().toString().slice(-4)}`,
      companyId: currentCompany.id,
      companyName: currentCompany.name,
      auditorId: noveltyType === 'create' ? `aud-${Date.now().toString().slice(-4)}` : targetAuditor?.id,
      auditorName: noveltyType === 'create' ? fullName : (targetAuditor?.fullName || fullName),
      auditorPhotoUrl: noveltyType === 'create' ? finalPhoto : (targetAuditor?.photoUrl || finalPhoto),
      auditorJobTitle: noveltyType === 'create' ? jobTitle : (targetAuditor?.jobTitle || jobTitle),
      type: noveltyType,
      status: 'registered' as const,
      reason,
      submittedBy: directorName,
      submittedById: directorId,
      submittedRole: 'Director de Zona',
      submittedAt: new Date().toISOString(),
      proposedData: noveltyType === 'update' ? updateData : noveltyType === 'retire' ? { retireDate } : {
        documentNumber: noveltyType === 'create' ? documentNumber : targetAuditor?.documentNumber,
        fullName: noveltyType === 'create' ? fullName : targetAuditor?.fullName,
        jobTitle,
        profession,
        educationLevel,
        additionalEducation: additionalEducation || null,
        corporateEmail: noveltyType === 'create' ? corporateEmail : targetAuditor?.corporateEmail,
        personalEmail: personalEmail || null,
        corporatePhone: corporatePhone || null,
        personalPhone: personalPhone || null,
        birthDate,
        birthdayDay,
        birthdayMonth,
        hireDate,
        vacationDate: vacationDate || null,
        ...(canViewSalary ? {
          salaryScale,
          baseSalary,
          transportationAllowance,
          housingAllowance,
          bonus,
          totalSalary,
        } : {}),
        photoUrl: finalPhoto,
        gender,
      },
    };

    try {
      const saved = await onSubmit(noveltyPayload);
      if (!saved) throw new Error('No se pudo guardar la novedad. Revisa la conexión y vuelve a intentarlo.');
      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (error) {
      setIsSubmitting(false);
      setStepError(error instanceof Error ? error.message : 'No fue posible guardar la novedad.');
      return;
    }

    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      // Reset state
      setCurrentStep(1);
      setStepError(null);
      setPhotoUrl('');
    }, 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/30 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white border border-slate-200 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl shadow-blue-950/10 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER CORPORATIVO */}
        <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-white via-slate-50 to-blue-50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-sky-400">
              <FileEdit className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-blue-950 tracking-tight">
                  Registrar Nueva Novedad
                </h3>
                {/* CONTEXTO ESTABLECIDO DE EMPRESA (BADGE ELEGANTE) */}
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/25 text-sky-300 text-[11px] font-semibold">
                  <Building2 className="w-3 h-3 text-sky-400" />
                  {currentCompany.name} ({currentCompany.acronym})
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Módulo oficial de registro y actualización operativa en auditoría
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {selectedAuditor && onBackToAuditor && (
              <button type="button" onClick={onBackToAuditor} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-50 transition">
                <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Volver a ficha</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-blue-900 hover:bg-blue-50 transition cursor-pointer"
              title="Cerrar ventana"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CONTENIDO SCROLLABLE */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 custom-scrollbar bg-slate-50">
          {/* ÉXITO */}
          {isSuccess ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30 animate-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-xl font-bold text-white">¡Novedad Registrada con Éxito!</h4>
              <p className="text-xs text-slate-300 max-w-md mx-auto">
                La novedad ha sido registrada formalmente en el sistema y actualizada de inmediato en el directorio de{' '}
                <span className="text-sky-400 font-bold">{currentCompany.name}</span>.
              </p>
            </div>
          ) : (
            <>
              {/* SELECTOR DE TIPO DE NOVEDAD */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Tipo de Operación
                  </label>
                  {/* Contexto visible en móvil */}
                  <span className="sm:hidden text-[10px] text-sky-400 font-semibold truncate max-w-[200px]">
                    {currentCompany.acronym}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNoveltyType('create');
                      setCurrentStep(1);
                      setStepError(null);
                    }}
                    className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl border text-xs font-bold transition cursor-pointer ${noveltyType === 'create'
                        ? 'bg-blue-50 border-blue-200 text-blue-950 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:text-blue-950 hover:bg-slate-50'
                      }`}
                  >
                    <UserPlus className="w-4 h-4 text-sky-400" />
                    <span>Nuevo Ingreso</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNoveltyType('update');
                      setStepError(null);
                    }}
                    className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl border text-xs font-bold transition cursor-pointer ${noveltyType === 'update'
                        ? 'bg-blue-50 border-blue-200 text-blue-950 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:text-blue-950 hover:bg-slate-50'
                      }`}
                  >
                    <FileEdit className="w-4 h-4 text-sky-400" />
                    <span>Modificación</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNoveltyType('retire');
                      setStepError(null);
                    }}
                    className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl border text-xs font-bold transition cursor-pointer ${noveltyType === 'retire'
                        ? 'bg-rose-50 border-rose-200 text-rose-800 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-700 hover:text-blue-950 hover:bg-slate-50'
                      }`}
                  >
                    <UserMinus className="w-4 h-4 text-rose-400" />
                    <span>Retiro</span>
                  </button>
                </div>
              </div>

              {/* AVISO DE ERROR DE VALIDACIÓN */}
              {stepError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-in fade-in duration-200">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{stepError}</span>
                </div>
              )}

              {/* ========================================================= */}
              {/* CASO 1: WIZARD MULTI-PASO PARA NUEVO INGRESO               */}
              {/* ========================================================= */}
              {noveltyType === 'create' && (
                <div className="space-y-5">
                  {/* BARRA DE PROGRESO DE SECCIONES (STEPPER) */}
                  <div className="bg-[#101626] border border-[#1b253b] rounded-2xl p-3">
                    <div className={`${visibleSteps.length === 5 ? 'grid-cols-5' : 'grid-cols-4'} grid gap-1.5 text-center`}>
                      {[
                        { num: 1, title: 'Personales', icon: User },
                        { num: 2, title: 'Laborales', icon: Briefcase },
                        ...(canViewSalary ? [{ num: 3, title: 'Salario', icon: DollarSign }] : []),
                        { num: 4, title: 'Foto & CV', icon: Camera },
                        { num: 5, title: 'Confirmar', icon: Check },
                      ].map((s) => {
                        const isCurrent = currentStep === s.num;
                        const isDone = currentStep > s.num;
                        return (
                          <button
                            key={s.num}
                            type="button"
                            onClick={() => {
                              if (isDone) setCurrentStep(s.num);
                            }}
                            className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-1.5 px-1 rounded-xl transition cursor-pointer ${isCurrent
                                ? 'bg-blue-600/25 border border-blue-500/60 text-sky-300 font-bold'
                                : isDone
                                  ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                                  : 'text-slate-500 border border-transparent'
                              }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${isCurrent
                                  ? 'bg-blue-600 text-white'
                                  : isDone
                                    ? 'bg-emerald-500 text-slate-950 font-bold'
                                    : 'bg-[#182236] text-slate-400'
                                }`}
                            >
                              {isDone ? '✓' : s.num}
                            </span>
                            <span className="text-[11px] hidden md:inline truncate">{s.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* PASO 1: DATOS PERSONALES */}
                  {currentStep === 1 && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      <div className="border-b border-[#182338] pb-2">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <User className="w-4 h-4 text-sky-400" />
                          Sección 1: Identificación y Datos Personales
                        </h4>
                        <p className="text-xs text-slate-400">
                          Información básica para el expediente del auditor en la zona
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Nombre Completo <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. Diana Patricia Gómez Benavides"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Cédula / Documento C.C. <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. 1085293847"
                            value={documentNumber}
                            onChange={(e) => setDocumentNumber(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Género
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setGender('M')}
                              className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${gender === 'M'
                                  ? 'bg-blue-600/20 border-blue-500 text-sky-300'
                                  : 'bg-[#121929] border-[#1e293b] text-slate-400 hover:text-white'
                                }`}
                            >
                              Masculino
                            </button>
                            <button
                              type="button"
                              onClick={() => setGender('F')}
                              className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${gender === 'F'
                                  ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                                  : 'bg-[#121929] border-[#1e293b] text-slate-400 hover:text-white'
                                }`}
                            >
                              Femenino
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Fecha de Nacimiento
                          </label>
                          <input
                            type="date"
                            value={birthDate}
                            onChange={(e) => setBirthDate(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Correo Corporativo <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="ejemplo@supergirosnarino.co"
                            value={corporateEmail}
                            onChange={(e) => setCorporateEmail(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Correo Personal (Opcional)
                          </label>
                          <input
                            type="email"
                            placeholder="correo.personal@gmail.com"
                            value={personalEmail}
                            onChange={(e) => setPersonalEmail(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Celular Corporativo
                          </label>
                          <input
                            type="text"
                            placeholder="Ej. 311 762 3561"
                            value={corporatePhone}
                            onChange={(e) => setCorporatePhone(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Celular Personal
                          </label>
                          <input
                            type="text"
                            placeholder="Ej. 322 865 1165"
                            value={personalPhone}
                            onChange={(e) => setPersonalPhone(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PASO 2: DATOS LABORALES Y EDUCACIÓN */}
                  {currentStep === 2 && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      <div className="border-b border-[#182338] pb-2">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-sky-400" />
                          Sección 2: Cargo y Formación Académica
                        </h4>
                        <p className="text-xs text-slate-400">
                          Perfil funcional dentro del equipo de auditoría
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Cargo Asignado <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. Analista de Auditoría, Coordinador(a)"
                            value={jobTitle}
                            onChange={(e) => setJobTitle(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Nivel Académico <span className="text-rose-400">*</span>
                          </label>
                          <select
                            value={educationLevel}
                            onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                            className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10 transition"
                          >
                            <option className="bg-white text-slate-900" value="Profesional">Profesional</option>
                            <option className="bg-white text-slate-900" value="Especialista">Especialista</option>
                            <option className="bg-white text-slate-900" value="Magíster">Magíster</option>
                            <option className="bg-white text-slate-900" value="Tecnólogo">Tecnólogo</option>
                            <option className="bg-white text-slate-900" value="Técnico">Técnico</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Profesión Base <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ej. Contador Público, Ingeniero Industrial, Administrador Financiero"
                            value={profession}
                            onChange={(e) => setProfession(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Posgrado / Especialización / Certificación Adicional
                          </label>
                          <input
                            type="text"
                            placeholder="Ej. Especialización en Auditoría de Sistemas, Diplomado en Gestión del Riesgo"
                            value={additionalEducation}
                            onChange={(e) => setAdditionalEducation(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Fecha de Ingreso a la Empresa
                          </label>
                          <input
                            type="date"
                            value={hireDate}
                            onChange={(e) => setHireDate(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Fecha Programada Vacaciones (Opcional)
                          </label>
                          <input
                            type="date"
                            value={vacationDate}
                            onChange={(e) => setVacationDate(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PASO 3: ESTRUCTURA SALARIAL */}
                  {currentStep === 3 && canViewSalary && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      <div className="border-b border-[#182338] pb-2">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-emerald-400" />
                          Sección 3: Estructura Salarial y Compensación
                        </h4>
                        <p className="text-xs text-slate-400">
                          Asignación económica mensual del nuevo auditor
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Salario Básico Mensual ($ COP) <span className="text-rose-400">*</span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="50000"
                            required
                            value={baseSalary}
                            onChange={(e) => setBaseSalary(Number(e.target.value))}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
                          />
                          <span className="text-[10px] text-emerald-400 font-semibold block mt-1">
                            {formatCOP(baseSalary)}
                          </span>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Escala Salarial
                          </label>
                          <input
                            type="text"
                            placeholder="Ej. Escala 2, Nivel Operativo, Senior"
                            value={salaryScale}
                            onChange={(e) => setSalaryScale(e.target.value)}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Auxilio de Rodamiento / Movilización ($ COP)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="20000"
                            value={transportationAllowance}
                            onChange={(e) => setTransportationAllowance(Number(e.target.value))}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Auxilio de Vivienda ($ COP)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="50000"
                            value={housingAllowance}
                            onChange={(e) => setHousingAllowance(Number(e.target.value))}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                            Bonificación Fija o Variable ($ COP)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="50000"
                            value={bonus}
                            onChange={(e) => setBonus(Number(e.target.value))}
                            className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                          />
                        </div>
                      </div>

                      {/* TARJETA RESUMEN TOTAL DEVENGADO EN TIEMPO REAL */}
                      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-[#101b2a] to-[#0c1424] border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400 block">
                            Total Mensual Devengado (Calculado)
                          </span>
                          <span className="text-xl font-black text-white">
                            {formatCOP(totalSalary)}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-300 sm:text-right">
                          <span>Básico: {formatCOP(baseSalary)}</span>
                          {transportationAllowance > 0 && <span className="block text-slate-400">+ Rodamiento: {formatCOP(transportationAllowance)}</span>}
                          {housingAllowance > 0 && <span className="block text-slate-400">+ Vivienda: {formatCOP(housingAllowance)}</span>}
                          {bonus > 0 && <span className="block text-slate-400">+ Bonificación: {formatCOP(bonus)}</span>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PASO 4: FOTO EJECUTIVA Y HOJA DE VIDA EN PDF */}
                  {currentStep === 4 && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      {/* HEADER COMPACTO SIN SUBTÍTULO INNECESARIO */}
                      <div className="border-b border-[#182338] pb-2 flex items-center justify-between">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <Camera className="w-4 h-4 text-sky-400" />
                          Sección 4: Fotografía Ejecutiva y Hoja de Vida
                        </h4>
                      </div>

                      {/* RECOMENDACIÓN COMPACTA DE PROPORCIÓN Y TAMAÑO */}
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[11px] text-slate-300">
                        <span className="font-bold text-sky-300 shrink-0">Recomendación:</span>
                        <span className="truncate">Proporción vertical <strong>4:5</strong> o <strong>1:1</strong> • Tamaño sugerido: mín. <strong>600×800 px</strong></span>
                      </div>

                      {/* ÁREA DE FOTO: CONTROLES COMPACTOS (50%) + VISTA PREVIA AMPLIADA (50%) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-[#101726] border border-[#1b253b] rounded-2xl p-4">
                        {/* CONTROLES A LA IZQUIERDA (50%) */}
                        <div className="space-y-2.5">
                          <input
                            type="file"
                            ref={fileInputRef}
                            accept="image/*"
                            onChange={handlePhotoFileUpload}
                            className="hidden"
                          />

                          {!photoUrl ? (
                            <div
                              onClick={() => fileInputRef.current?.click()}
                              className="p-5 rounded-xl border-2 border-dashed border-[#1e2a42] hover:border-sky-500/60 bg-[#0c1322] hover:bg-[#10192e] transition cursor-pointer flex flex-col items-center justify-center text-center space-y-2 group"
                            >
                              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-sky-400 group-hover:scale-105 group-hover:bg-blue-500/20 transition flex items-center justify-center">
                                <Upload className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white">Subir Fotografía del Auditor</p>
                                <p className="text-[10px] text-slate-400">JPG, PNG o WEBP</p>
                              </div>
                              <span className="text-[10px] text-sky-400 font-semibold bg-sky-500/10 px-2 py-0.5 rounded-full border border-sky-500/20">
                                Carga Obligatoria
                              </span>
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              {/* Botón para cambiar foto */}
                              <div className="flex items-center justify-between pb-1 border-b border-[#182338]">
                                <span className="text-[11px] font-bold text-slate-300">Ajuste de Encuadre</span>
                                <button
                                  type="button"
                                  onClick={() => fileInputRef.current?.click()}
                                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#162238] hover:bg-[#1e2d4a] text-sky-300 text-[10px] font-semibold transition cursor-pointer"
                                >
                                  <Upload className="w-3 h-3" />
                                  <span>Cambiar Foto</span>
                                </button>
                              </div>

                              {/* Zoom Slider */}
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                                  <span className="flex items-center gap-1 text-slate-400">
                                    <ZoomIn className="w-3 h-3 text-sky-400" />
                                    Zoom / Escala
                                  </span>
                                  <span className="text-sky-400 text-[10px] font-bold">{photoZoom.toFixed(2)}x</span>
                                </div>
                                <input
                                  type="range"
                                  min="1.0"
                                  max="2.5"
                                  step="0.05"
                                  value={photoZoom}
                                  onChange={(e) => setPhotoZoom(parseFloat(e.target.value))}
                                  className="w-full h-1 bg-[#1b253b] rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                              </div>

                              {/* Posición Vertical (Eje Y) */}
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                                  <span className="flex items-center gap-1 text-slate-400">
                                    <MoveVertical className="w-3 h-3 text-sky-400" />
                                    Posición Vertical
                                  </span>
                                  <span className="text-sky-400 text-[10px] font-bold">{photoPosY}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="1"
                                  value={photoPosY}
                                  onChange={(e) => setPhotoPosY(parseInt(e.target.value, 10))}
                                  className="w-full h-1 bg-[#1b253b] rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                              </div>

                              {/* Posición Horizontal (Eje X) */}
                              <div className="space-y-0.5">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
                                  <span className="flex items-center gap-1 text-slate-400">
                                    <MoveHorizontal className="w-3 h-3 text-sky-400" />
                                    Posición Horizontal
                                  </span>
                                  <span className="text-sky-400 text-[10px] font-bold">{photoPosX}%</span>
                                </div>
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="1"
                                  value={photoPosX}
                                  onChange={(e) => setPhotoPosX(parseInt(e.target.value, 10))}
                                  className="w-full h-1 bg-[#1b253b] rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                              </div>

                              {/* Botón Reset */}
                              <div className="flex items-center justify-between pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPhotoZoom(1.0);
                                    setPhotoPosY(50);
                                    setPhotoPosX(50);
                                  }}
                                  className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>Restablecer</span>
                                </button>
                                <span className="text-[10px] text-emerald-400 font-medium">✓ Encuadre en vivo</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* VISTA PREVIA AMPLIADA A LA DERECHA (50%) */}
                        <div className="flex flex-col items-center justify-center p-3.5 rounded-2xl bg-[#0a0f1a] border border-[#162136] space-y-2.5 min-h-[220px]">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                            Vista Previa en Tiempo Real
                          </span>

                          {photoUrl ? (
                            <div className="flex items-center justify-center gap-5">
                              {/* Preview Circular Ampliado (Directorio) */}
                              <div className="flex flex-col items-center gap-1.5">
                                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-sky-400/70 shadow-xl shadow-sky-500/10 bg-[#0e1626]">
                                  <img
                                    src={photoUrl}
                                    alt="Preview circular"
                                    className="w-full h-full object-cover transition-transform"
                                    style={{
                                      transform: `scale(${photoZoom})`,
                                      objectPosition: `${photoPosX}% ${photoPosY}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-[10px] text-slate-400 font-semibold">Directorio</span>
                              </div>

                              {/* Preview Vertical 4:5 Ampliado (Ficha Ejecutiva) */}
                              <div className="flex flex-col items-center gap-1.5">
                                <div className="relative w-24 h-32 sm:w-28 sm:h-36 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl bg-[#0e1626]">
                                  <img
                                    src={photoUrl}
                                    alt="Preview vertical"
                                    className="w-full h-full object-cover transition-transform"
                                    style={{
                                      transform: `scale(${photoZoom})`,
                                      objectPosition: `${photoPosX}% ${photoPosY}%`,
                                    }}
                                  />
                                </div>
                                <span className="text-[10px] text-slate-400 font-semibold">Ficha Ejecutiva</span>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center justify-center py-6 text-center space-y-2">
                              <div className="w-14 h-14 rounded-full bg-[#111827] border border-dashed border-slate-700 flex items-center justify-center text-slate-500">
                                <Camera className="w-6 h-6" />
                              </div>
                              <p className="text-xs text-slate-400 font-medium">Sin fotografía cargada</p>
                              <span className="text-[10px] text-slate-500">Sube la foto para previsualizar el encuadre</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ADJUNTAR HOJA DE VIDA EN PDF (MÁXIMO 10 MB) */}
                      <div className="pt-2 border-t border-[#182338]">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                            Hoja de Vida del Auditor (Formato PDF)
                          </label>
                          <span className="text-[10px] text-slate-500 font-medium">Máx. 10 MB</span>
                        </div>

                        <input
                          type="file"
                          ref={pdfInputRef}
                          accept=".pdf,application/pdf"
                          onChange={handlePdfUpload}
                          className="hidden"
                        />

                        {pdfFileName ? (
                          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                                <FileText className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white truncate max-w-xs sm:max-w-md">
                                  {pdfFileName}
                                </p>
                                <span className="text-[10px] text-emerald-400 font-semibold">
                                  {pdfFileSize} • Documento PDF adjunto y validado
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setPdfFileName(null);
                                setPdfFileSize(null);
                              }}
                              className="text-xs text-rose-400 hover:text-rose-300 font-semibold px-2 py-1 rounded-lg hover:bg-rose-500/10 transition cursor-pointer"
                            >
                              Quitar
                            </button>
                          </div>
                        ) : (
                          <div
                            onClick={() => pdfInputRef.current?.click()}
                            className="p-4 rounded-2xl border-2 border-dashed border-[#1e2a42] hover:border-sky-500/50 bg-[#0f1627] hover:bg-[#131c33] transition cursor-pointer flex flex-col items-center justify-center text-center space-y-1"
                          >
                            <FileText className="w-6 h-6 text-slate-400" />
                            <p className="text-xs font-bold text-slate-200">
                              Haz click aquí para adjuntar la Hoja de Vida en PDF
                            </p>
                            <span className="text-[10px] text-slate-400">
                              Formatos admitidos: .pdf (Máx. 10 MB)
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* PASO 5: JUSTIFICACIÓN Y REVISIÓN FINAL */}
                  {currentStep === 5 && (
                    <div className="space-y-4 animate-in fade-in duration-200">
                      <div className="border-b border-[#182338] pb-2">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          Sección 5: Justificación y Confirmación de Registro
                        </h4>
                        <p className="text-xs text-slate-400">
                          Revisa la ficha sintética antes de asentar el registro en la base oficial
                        </p>
                      </div>

                      {/* TARJETA RESUMEN PREVIO */}
                      <div className="p-4 rounded-2xl bg-[#101726] border border-[#1b253b] grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        <div className="sm:col-span-3 flex justify-center">
                          <div className="w-24 h-28 rounded-2xl overflow-hidden border-2 border-sky-400/60 shadow-xl bg-[#0a0f1a] flex items-center justify-center">
                            {photoUrl ? (
                              <img
                                src={photoUrl}
                                alt={fullName}
                                className="w-full h-full object-cover"
                                style={{
                                  transform: `scale(${photoZoom})`,
                                  objectPosition: `${photoPosX}% ${photoPosY}%`,
                                }}
                              />
                            ) : (
                              <User className="w-10 h-10 text-slate-500" />
                            )}
                          </div>
                        </div>

                        <div className="sm:col-span-9 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold">
                              Nuevo Ingreso
                            </span>
                            <span className="text-[10px] text-slate-400">
                              Zona: <strong className="text-white">{currentCompany.name}</strong>
                            </span>
                          </div>

                          <h3 className="text-base font-bold text-white">{fullName || 'Nombre no asignado'}</h3>
                          <p className="text-slate-300">
                            <strong>{jobTitle}</strong> • {profession} ({educationLevel})
                          </p>

                          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
                            <div>
                              <span>C.C.: <strong className="text-slate-200">{documentNumber}</strong></span>
                            </div>
                            {canViewSalary && <div>
                              <span>Salario Total: <strong className="text-emerald-400">{formatCOP(totalSalary)}</strong></span>
                            </div>}
                            <div>
                              <span>Correo: <strong className="text-slate-200 truncate block">{corporateEmail}</strong></span>
                            </div>
                            <div>
                              <span>HV Adjunta: <strong className="text-slate-200">{pdfFileName || 'Pendiente'}</strong></span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* DETALLE Y JUSTIFICACIÓN */}
                      <div>
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Justificación Oficial del Nuevo Ingreso <span className="text-rose-400">*</span>
                        </label>
                        <textarea
                          required
                          rows={3}
                          placeholder="Describe el motivo del ingreso, vacante cubierta, aprobación de presidencia o apertura de plaza de auditoría..."
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* NAVEGACIÓN INFERIOR WIZARD */}
                  <div className="flex items-center justify-between pt-4 border-t border-[#162136]">
                    {currentStep > 1 ? (
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-[#141d30] hover:bg-[#1a2845] transition cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Anterior</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                      >
                        Cancelar
                      </button>
                    )}

                    {currentStep < 5 ? (
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition active:scale-95 cursor-pointer"
                      >
                        <span>Siguiente Paso</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleSubmit}
                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/25 transition active:scale-95 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        <span>{isSubmitting ? 'Registrando...' : 'Registrar Nuevo Auditor'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ========================================================= */}
              {/* CASO 2: MODIFICACIÓN DE DATOS                             */}
              {/* ========================================================= */}
              {noveltyType === 'update' && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-[#101726] border border-[#1b253b] space-y-3">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Seleccionar Colaborador a Modificar
                    </label>

                    {companyAuditors.length > 0 ? (
                      <select
                        value={selectedAuditorId}
                        onChange={(e) => handleAuditorChange(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10 transition"
                      >
                        {companyAuditors.map((aud) => (
                          <option className="bg-white text-slate-900" key={aud.id} value={aud.id}>
                            {aud.fullName} — {aud.jobTitle} (C.C. {aud.documentNumber})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-xs text-amber-400">
                        No hay auditores activos registrados en esta zona.
                      </p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Datos a actualizar</p>
                        <h4 className="text-sm font-bold text-blue-950">{modificationSections[modificationSection]}</h4>
                      </div>
                      <span className="text-xs font-semibold text-slate-500">{modificationSection + 1} / {modificationSections.length}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="tablist" aria-label="Conjuntos de datos modificables">
                      {modificationSections.map((section, index) => (
                        <button
                          key={section}
                          type="button"
                          role="tab"
                          aria-selected={modificationSection === index}
                          onClick={() => { setModificationSection(index); setStepError(null); }}
                          className={`rounded-lg px-2 py-2 text-[10px] sm:text-xs font-semibold transition ${modificationSection === index ? 'bg-blue-900 text-white shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-900'}`}
                        >
                          {section}
                        </button>
                      ))}
                    </div>
                  </div>

                  {modificationSection === 0 && (
                    <div key="modification-work-education" className="modification-panel-enter grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Cargo</label>
                        <input type="text" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Nivel académico</label>
                        <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value as EducationLevel)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10">
                          {['Profesional', 'Especialista', 'Magíster', 'Tecnólogo', 'Técnico'].map((level) => <option className="bg-white text-slate-900" key={level} value={level}>{level}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Profesión</label>
                        <input type="text" value={profession} onChange={(e) => setProfession(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Títulos, tecnólogos y certificaciones</label>
                        <textarea rows={2} value={additionalEducation} onChange={(e) => setAdditionalEducation(e.target.value)} placeholder="Agrega títulos, estudios tecnológicos o certificaciones" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10 resize-y" />
                      </div>
                    </div>
                  )}

                  {modificationSection === 1 && (
                    <div key="modification-contact" className="modification-panel-enter grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Correo corporativo</label>
                        <input type="email" value={corporateEmail} onChange={(e) => setCorporateEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Correo personal</label>
                        <input type="email" value={personalEmail} onChange={(e) => setPersonalEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Celular corporativo</label>
                        <input type="tel" value={corporatePhone} onChange={(e) => setCorporatePhone(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Celular personal</label>
                        <input type="tel" value={personalPhone} onChange={(e) => setPersonalPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                      </div>
                    </div>
                  )}

                  {modificationSection === 2 && (
                    <div key="modification-compensation" className="modification-panel-enter rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                      {!canViewSalary && <p className="rounded-xl bg-blue-50 px-3 py-2 text-xs text-blue-900">Por privacidad, el salario actual no se muestra. Completa únicamente los valores que deseas cambiar; los campos vacíos se conservarán.</p>}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Salario básico mensual ($ COP)
                          <input type="number" min="0" step="50000" value={canViewSalary ? baseSalary : salaryChanges.baseSalary ?? ''} onChange={(e) => canViewSalary ? setBaseSalary(Number(e.target.value)) : setSalaryChanges((current) => ({ ...current, baseSalary: e.target.value === '' ? undefined : Number(e.target.value) }))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal normal-case text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                        </label>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Auxilio de transporte ($ COP)
                          <input type="number" min="0" step="10000" value={canViewSalary ? transportationAllowance : salaryChanges.transportationAllowance ?? ''} onChange={(e) => canViewSalary ? setTransportationAllowance(Number(e.target.value)) : setSalaryChanges((current) => ({ ...current, transportationAllowance: e.target.value === '' ? undefined : Number(e.target.value) }))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal normal-case text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                        </label>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Auxilio de vivienda ($ COP)
                          <input type="number" min="0" step="10000" value={canViewSalary ? housingAllowance : salaryChanges.housingAllowance ?? ''} onChange={(e) => canViewSalary ? setHousingAllowance(Number(e.target.value)) : setSalaryChanges((current) => ({ ...current, housingAllowance: e.target.value === '' ? undefined : Number(e.target.value) }))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal normal-case text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                        </label>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Bonificación ($ COP)
                          <input type="number" min="0" step="10000" value={canViewSalary ? bonus : salaryChanges.bonus ?? ''} onChange={(e) => canViewSalary ? setBonus(Number(e.target.value)) : setSalaryChanges((current) => ({ ...current, bonus: e.target.value === '' ? undefined : Number(e.target.value) }))} className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal normal-case text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                        </label>
                        <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider sm:col-span-2">Escala salarial
                          <input type="text" value={canViewSalary ? salaryScale : salaryChanges.salaryScale ?? ''} onChange={(e) => canViewSalary ? setSalaryScale(e.target.value) : setSalaryChanges((current) => ({ ...current, salaryScale: e.target.value || undefined }))} placeholder="Ej. Nivel Operativo" className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-normal normal-case text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10" />
                        </label>
                      </div>
                    </div>
                  )}

                  {modificationSection === 3 && (
                    <div key="modification-reason" className="modification-panel-enter rounded-2xl border border-slate-200 bg-white p-4">
                      <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">Motivo y justificación de la modificación <span className="text-rose-700">*</span></label>
                      <textarea required rows={4} placeholder="Indica el motivo de los cambios realizados..." value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-900/10 resize-y" />
                      <p className="mt-2 text-xs text-slate-500">El historial guardará únicamente los campos cuyo valor hayas modificado.</p>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <button type="button" disabled={modificationSection === 0} onClick={() => changeModificationSection(-1)} aria-label="Conjunto anterior" title={modificationSection > 0 ? `Anterior: ${modificationSections[modificationSection - 1]}` : 'Estás en el primer conjunto'} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white text-blue-900 shadow-sm transition hover:border-blue-400 hover:bg-blue-50 hover:shadow disabled:cursor-not-allowed disabled:opacity-40">
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    {modificationSection < modificationSections.length - 1 && <button type="button" onClick={() => changeModificationSection(1)} aria-label="Siguiente conjunto" title={`Siguiente: ${modificationSections[modificationSection + 1]}`} className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-900 text-white shadow-sm transition hover:bg-blue-800 hover:shadow-md">
                      <ChevronRight className="h-5 w-5" />
                    </button>}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#162136]">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition active:scale-95 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? 'Registrando...' : 'Registrar Modificación'}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* ========================================================= */}
              {/* CASO 3: RETIRO DE COLABORADOR                             */}
              {/* ========================================================= */}
              {noveltyType === 'retire' && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-3">
                    <label className="text-[11px] font-bold text-rose-800 uppercase tracking-wider block">
                      Seleccionar Colaborador a Retirar
                    </label>

                    {companyAuditors.length > 0 ? (
                      <select
                        value={selectedAuditorId}
                        onChange={(e) => handleAuditorChange(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-rose-700 focus:ring-2 focus:ring-rose-900/10 transition"
                      >
                        {companyAuditors.map((aud) => (
                          <option className="bg-white text-slate-900" key={aud.id} value={aud.id}>
                            {aud.fullName} — {aud.jobTitle} (C.C. {aud.documentNumber})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-xs text-amber-400">
                        No hay auditores disponibles para retiro en esta zona.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Fecha Efectiva del Retiro
                    </label>
                    <input
                      type="date"
                      required
                      value={retireDate}
                      onChange={(e) => setRetireDate(e.target.value)}
                      className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-rose-500 transition"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Motivo y Justificación del Retiro <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Describe la causa: Renuncia voluntaria, terminación de contrato, mutuo acuerdo o traslado a otra área..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full bg-[#121929] border border-[#1e293b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#162136]">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20 transition active:scale-95 cursor-pointer disabled:opacity-50"
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? 'Registrando...' : 'Registrar Retiro'}</span>
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

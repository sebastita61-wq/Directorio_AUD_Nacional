export interface Company {
  id: string;
  name: string;
  acronym: string;
  zone: string;
  department: string;
  isActive: boolean;
  auditorsCount: number;
}

export type EmploymentStatus = 'active' | 'inactive' | 'pending' | 'vacation';
export type EducationLevel = 'Profesional' | 'Especialista' | 'Magíster' | 'Técnico' | 'Tecnólogo';
export type UserRole = 'super_admin' | 'company_director' | 'viewer';

export interface Auditor {
  id: string;
  companyId: string;
  companyName: string;
  companyAcronym: string;
  documentNumber: string;
  fullName: string;
  jobTitle: string;
  corporateEmail: string;
  personalEmail: string | null;
  corporatePhone: string | null;
  personalPhone: string | null;
  profession: string;
  additionalEducation: string | null;
  educationLevel: EducationLevel;
  birthDate: string; // YYYY-MM-DD
  hireDate: string; // YYYY-MM-DD
  vacationDate: string | null;
  birthdayDay: number;
  birthdayMonth: string;
  // Componentes salariales (restringidos a Super Administradores)
  salaryScale: string | null;
  baseSalary: number;
  transportationAllowance: number;
  housingAllowance: number;
  bonus: number;
  totalSalary: number;
  status: EmploymentStatus;
  photoUrl: string;
  gender: 'M' | 'F';
}

export type NoveltyType = 'create' | 'update' | 'retire';

export interface ChangeRequest {
  id: string;
  companyId: string;
  companyName: string;
  auditorId?: string;
  auditorName: string;
  auditorPhotoUrl?: string;
  auditorJobTitle?: string;
  type: NoveltyType;
  status: 'registered';
  reason: string;
  submittedBy: string;
  submittedById?: string;
  submittedRole: string;
  submittedAt: string;
  proposedData: Partial<Auditor> & { retireDate?: string };
}

export interface MetricSummary {
  totalAuditors: number;
  activeAuditors: number;
  coordinatorsAndManagers: number;
  specialistsCount: number;
  totalNovelties: number;
  birthdaysThisMonth: number;
}

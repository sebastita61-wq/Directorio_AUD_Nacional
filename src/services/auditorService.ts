import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Auditor, Company, ChangeRequest, EducationLevel, EmploymentStatus } from '@/types/auditor';
import { initialAuditors, initialCompanies, initialRequests } from '@/data/mock-auditors';

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

/**
 * Obtener listado de empresas desde Supabase (con fallback a mock data)
 */
export async function fetchCompaniesFromDb(): Promise<Company[]> {
  if (!isSupabaseConfigured()) {
    return initialCompanies;
  }

  try {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('name', { ascending: true });

    if (error || !data || data.length === 0) {
      console.warn('Error o sin datos en Supabase companies, usando fallback local:', error?.message);
      return initialCompanies;
    }

    return data.map((c: any, index: number) => ({
      id: c.id === 'a0000000-0000-0000-0000-000000000001' ? 'comp-01' : c.id,
      name: c.name,
      acronym: c.acronym,
      zone: c.zone,
      department: c.department,
      isActive: c.is_active,
      auditorsCount: index === 0 ? 10 : 0,
    }));
  } catch (err) {
    console.error('Error conectando a Supabase companies:', err);
    return initialCompanies;
  }
}

/**
 * Obtener todos los auditores desde Supabase con sus salarios y empresas vinculadas
 */
export async function fetchAuditorsFromDb(): Promise<Auditor[]> {
  if (!isSupabaseConfigured()) {
    return initialAuditors;
  }

  try {
    const { data, error } = await supabase
      .from('auditors')
      .select('*, salary_records(*), companies(name, acronym)');

    if (error || !data || data.length === 0) {
      console.warn('Error o sin datos en Supabase auditors, usando fallback local:', error?.message);
      return initialAuditors;
    }

    return data.map((aud: any) => {
      const sal = aud.salary_records && aud.salary_records.length > 0 ? aud.salary_records[0] : null;
      const bDate = aud.birth_date || '1995-05-15';
      const bMonthIdx = parseInt(bDate.split('-')[1], 10) - 1;
      const bDay = parseInt(bDate.split('-')[2], 10) || 15;

      const baseSalary = sal ? Number(sal.base_salary) : 2800000;
      const transportationAllowance = sal ? Number(sal.transportation_allowance) : 0;
      const housingAllowance = sal ? Number(sal.housing_allowance) : 0;
      const bonus = sal ? Number(sal.bonus) : 0;
      const totalSalary = sal ? Number(sal.total_salary) : baseSalary + transportationAllowance + housingAllowance + bonus;

      return {
        id: aud.id,
        companyId: aud.company_id === 'a0000000-0000-0000-0000-000000000001' ? 'comp-01' : aud.company_id,
        companyName: aud.companies?.name || 'Superservicios de Nariño (Empresa 1)',
        companyAcronym: aud.companies?.acronym || 'SSN',
        documentNumber: aud.identification_number,
        fullName: aud.full_name,
        jobTitle: aud.job_title,
        corporateEmail: aud.corporate_email,
        personalEmail: aud.personal_email || null,
        corporatePhone: aud.corporate_phone || null,
        personalPhone: aud.personal_phone || null,
        profession: aud.profession,
        additionalEducation: aud.additional_education || null,
        educationLevel: (aud.education_level || 'Profesional') as EducationLevel,
        birthDate: bDate,
        hireDate: aud.hire_date || '2020-01-01',
        vacationDate: aud.vacation_date || null,
        birthdayDay: bDay,
        birthdayMonth: MONTH_NAMES[bMonthIdx] || 'Mayo',
        salaryScale: sal?.salary_scale || null,
        baseSalary,
        transportationAllowance,
        housingAllowance,
        bonus,
        totalSalary,
        status: (aud.employment_status || 'active') as EmploymentStatus,
        photoUrl: aud.photo_path || '/photos/auditor-1.jpg',
        gender: (aud.gender || 'M') as 'M' | 'F',
      };
    });
  } catch (err) {
    console.error('Error conectando a Supabase auditors:', err);
    return initialAuditors;
  }
}

/**
 * Obtener solicitudes de cambio / novedades desde Supabase
 */
export async function fetchNoveltiesFromDb(): Promise<ChangeRequest[]> {
  if (!isSupabaseConfigured()) {
    return initialRequests;
  }

  try {
    const { data, error } = await supabase
      .from('change_requests')
      .select('*, companies(name)')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return initialRequests;
    }

    return data.map((req: any) => ({
      id: req.id,
      companyId: req.company_id,
      companyName: req.companies?.name || 'Superservicios de Nariño (Empresa 1)',
      auditorId: req.auditor_id,
      auditorName: req.auditor_name,
      auditorPhotoUrl: req.proposed_data?.photoUrl || '/photos/auditor-1.jpg',
      auditorJobTitle: req.proposed_data?.jobTitle || 'Analista',
      type: req.request_type,
      status: 'registered',
      reason: req.reason,
      submittedBy: req.submitted_by_name || 'Director de Zona',
      submittedRole: 'Director de Zona',
      submittedAt: req.created_at,
      proposedData: req.proposed_data || {},
    }));
  } catch (err) {
    console.error('Error conectando a Supabase change_requests:', err);
    return initialRequests;
  }
}

/**
 * Registrar una novedad en Supabase y actualizar la base operativa
 */
export async function saveNoveltyToDb(novelty: ChangeRequest): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    return true;
  }

  try {
    const dbCompanyId = novelty.companyId === 'comp-01' ? 'a0000000-0000-0000-0000-000000000001' : novelty.companyId;

    // 1. Guardar la novedad en change_requests
    const { error: noveltyError } = await supabase.from('change_requests').insert({
      id: novelty.id.startsWith('nov-') ? undefined : novelty.id,
      company_id: dbCompanyId,
      auditor_id: novelty.auditorId && !novelty.auditorId.startsWith('aud-') ? novelty.auditorId : null,
      auditor_name: novelty.auditorName,
      request_type: novelty.type,
      status: 'registered',
      reason: novelty.reason,
      submitted_by_name: novelty.submittedBy,
      proposed_data: novelty.proposedData,
    });

    if (noveltyError) {
      console.warn('Aviso al insertar en change_requests:', noveltyError.message);
    }

    // 2. Si es Nuevo Ingreso, insertar en tabla auditors y salary_records
    if (novelty.type === 'create') {
      const p = novelty.proposedData || {};
      const { data: newAud, error: audError } = await supabase
        .from('auditors')
        .insert({
          company_id: dbCompanyId,
          identification_number: p.documentNumber || `1085${Math.floor(100000 + Math.random() * 900000)}`,
          full_name: novelty.auditorName,
          job_title: p.jobTitle || 'Analista',
          corporate_email: p.corporateEmail || `${novelty.auditorName.toLowerCase().replace(/\s+/g, '.')}@supergirosnarino.co`,
          personal_email: p.personalEmail || null,
          corporate_phone: p.corporatePhone || null,
          personal_phone: p.personalPhone || null,
          profession: p.profession || 'Auditor',
          additional_education: p.additionalEducation || null,
          education_level: p.educationLevel || 'Profesional',
          birth_date: p.birthDate || '1995-05-15',
          hire_date: p.hireDate || new Date().toISOString().split('T')[0],
          vacation_date: p.vacationDate || null,
          gender: p.gender || 'M',
          photo_path: novelty.auditorPhotoUrl || '/photos/auditor-1.jpg',
          employment_status: 'active',
        })
        .select()
        .single();

      if (!audError && newAud) {
        await supabase.from('salary_records').insert({
          auditor_id: newAud.id,
          base_salary: Number(p.baseSalary) || 2800000,
          transportation_allowance: Number(p.transportationAllowance) || 0,
          housing_allowance: Number(p.housingAllowance) || 0,
          bonus: Number(p.bonus) || 0,
          salary_scale: p.salaryScale || 'Nivel Operativo',
        });
      }
    } else if (novelty.type === 'update' && novelty.auditorId) {
      const p = novelty.proposedData || {};
      await supabase
        .from('auditors')
        .update({
          job_title: p.jobTitle,
          profession: p.profession,
          education_level: p.educationLevel,
          additional_education: p.additionalEducation,
          photo_path: p.photoUrl,
        })
        .eq('id', novelty.auditorId);

      if (p.baseSalary !== undefined) {
        await supabase.from('salary_records').insert({
          auditor_id: novelty.auditorId,
          base_salary: Number(p.baseSalary) || 0,
          bonus: Number(p.bonus) || 0,
          salary_scale: p.salaryScale || null,
        });
      }
    } else if (novelty.type === 'retire' && novelty.auditorId) {
      await supabase
        .from('auditors')
        .update({ employment_status: 'inactive' })
        .eq('id', novelty.auditorId);
    }

    return true;
  } catch (err) {
    console.error('Error al persistir novedad en Supabase:', err);
    return false;
  }
}

import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-server';
import { getPool } from '@/lib/db';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    const pool = getPool();
    const companyClause = user.role === 'super_admin' ? '' : 'WHERE c.id = $1';
    const params = user.role === 'super_admin' ? [] : [user.dbCompanyId];
    const [companies, auditors, novelties] = await Promise.all([
      pool.query(`SELECT c.id, c.name, c.acronym, c.zone, c.department, c.is_active, COUNT(a.id)::int AS auditors_count FROM companies c LEFT JOIN auditors a ON a.company_id = c.id ${companyClause} GROUP BY c.id ORDER BY c.name`, params),
      pool.query(`SELECT a.*, c.name AS company_name, c.acronym AS company_acronym, s.salary_scale, s.base_salary, s.transportation_allowance, s.housing_allowance, s.bonus, s.total_salary FROM auditors a JOIN companies c ON c.id = a.company_id LEFT JOIN LATERAL (SELECT * FROM salary_records WHERE auditor_id = a.id ORDER BY effective_from DESC LIMIT 1) s ON true ${user.role === 'super_admin' ? '' : 'WHERE c.id = $1'} ORDER BY a.full_name`, params),
      pool.query(`SELECT cr.*, c.name AS company_name FROM change_requests cr JOIN companies c ON c.id = cr.company_id ${user.role === 'super_admin' ? '' : 'WHERE cr.company_id = $1'} ORDER BY cr.created_at DESC`, params),
    ]);
    const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
    return NextResponse.json({
      companies: companies.rows.map((c) => ({ id: c.id === 'a0000000-0000-0000-0000-000000000001' ? 'comp-01' : c.id, name: c.name, acronym: c.acronym, zone: c.zone, department: c.department, isActive: c.is_active, auditorsCount: c.auditors_count })),
      auditors: auditors.rows.map((a) => {
        const birthDate = a.birth_date?.toISOString?.().slice(0,10) || String(a.birth_date).slice(0,10);
        const [year, month, day] = birthDate.split('-');
        const baseSalary = user.canViewSalary ? Number(a.base_salary || 0) : 0;
        const transportationAllowance = user.canViewSalary ? Number(a.transportation_allowance || 0) : 0;
        const housingAllowance = user.canViewSalary ? Number(a.housing_allowance || 0) : 0;
        const bonus = user.canViewSalary ? Number(a.bonus || 0) : 0;
        return { id:a.id, companyId:a.company_id === 'a0000000-0000-0000-0000-000000000001' ? 'comp-01' : a.company_id, companyName:a.company_name, companyAcronym:a.company_acronym, documentNumber:a.identification_number, fullName:a.full_name, jobTitle:a.job_title, corporateEmail:a.corporate_email, personalEmail:a.personal_email, corporatePhone:a.corporate_phone, personalPhone:a.personal_phone, profession:a.profession, additionalEducation:a.additional_education, educationLevel:a.education_level, birthDate, hireDate:String(a.hire_date).slice(0,10), vacationDate:a.vacation_date ? String(a.vacation_date).slice(0,10) : null, birthdayDay:Number(day), birthdayMonth:monthNames[Number(month)-1] || 'Mayo', salaryScale:user.canViewSalary ? a.salary_scale : null, baseSalary, transportationAllowance, housingAllowance, bonus, totalSalary:user.canViewSalary ? Number(a.total_salary || 0) : 0, status:a.employment_status, photoUrl:a.photo_path || '/photos/auditor-1.jpg', gender:a.gender || 'M' };
      }),
      novelties: novelties.rows.map((n) => ({ id:n.id, companyId:n.company_id === 'a0000000-0000-0000-0000-000000000001' ? 'comp-01' : n.company_id, companyName:n.company_name, auditorId:n.auditor_id, auditorName:n.auditor_name, auditorPhotoUrl:n.proposed_data?.photoUrl || '/photos/auditor-1.jpg', auditorJobTitle:n.proposed_data?.jobTitle || 'Analista', type:n.request_type, status:'registered', reason:n.reason, submittedBy:n.submitted_by_name || 'Director de Zona', submittedRole:'Director de Zona', submittedAt:n.created_at, proposedData: user.canViewSalary ? n.proposed_data : Object.fromEntries(Object.entries(n.proposed_data || {}).filter(([key]) => !['salaryScale','baseSalary','transportationAllowance','housingAllowance','bonus','totalSalary'].includes(key))) })),
    });
  } catch (error) {
    console.error('Error consultando el directorio PostgreSQL:', error);
    return NextResponse.json({ error: 'No fue posible consultar PostgreSQL local.' }, { status: 503 });
  }
}

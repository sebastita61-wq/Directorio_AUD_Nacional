import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-server';
import { getPool } from '@/lib/db';
import type { ChangeRequest } from '@/types/auditor';

const profileFields = {
  jobTitle: 'job_title',
  profession: 'profession',
  educationLevel: 'education_level',
  additionalEducation: 'additional_education',
  corporateEmail: 'corporate_email',
  personalEmail: 'personal_email',
  corporatePhone: 'corporate_phone',
  personalPhone: 'personal_phone',
} as const;
const salaryFields = ['salaryScale', 'baseSalary', 'transportationAllowance', 'housingAllowance', 'bonus'] as const;
const roleLevels = ['Profesional', 'Especialista', 'Magíster', 'Tecnólogo', 'Técnico'];

function normalizeText(value: unknown) {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') throw new Error('El formato de un campo de texto no es válido.');
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: 'Origen inválido' }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  if (!['super_admin', 'company_director'].includes(user.role)) return NextResponse.json({ error: 'Sin permisos' }, { status: 403 });

  let novelty: ChangeRequest;
  try { novelty = await request.json() as ChangeRequest; }
  catch { return NextResponse.json({ error: 'La solicitud no tiene un formato válido.' }, { status: 400 }); }

  const companyId = novelty.companyId === 'comp-01' ? 'a0000000-0000-0000-0000-000000000001' : novelty.companyId;
  if (user.role === 'company_director' && companyId !== user.dbCompanyId) return NextResponse.json({ error: 'Empresa no autorizada' }, { status: 403 });
  if (!['create', 'update', 'retire'].includes(novelty.type)) return NextResponse.json({ error: 'Tipo de novedad inválido.' }, { status: 400 });

  const proposed = (novelty.proposedData || {}) as Record<string, unknown>;
  const db = getPool();
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    let auditorId = novelty.auditorId && !novelty.auditorId.startsWith('aud-') ? novelty.auditorId : null;
    let auditorName = novelty.auditorName;
    let persistedData = proposed;
    let salarySnapshot: { baseSalary: number; transportationAllowance: number; housingAllowance: number; bonus: number; salaryScale: string | null } | null = null;

    if (novelty.type === 'update') {
      if (!auditorId) throw new Error('Selecciona el colaborador que deseas modificar.');
      const { rows } = await client.query(`SELECT id, full_name, company_id, job_title, profession, education_level, additional_education, corporate_email, personal_email, corporate_phone, personal_phone FROM auditors WHERE id=$1 AND company_id=$2 FOR UPDATE`, [auditorId, companyId]);
      const current = rows[0];
      if (!current) throw new Error('El colaborador no existe en la empresa seleccionada.');
      auditorName = current.full_name;

      const changes: Record<string, unknown> = {};
      const assignments: string[] = [];
      const values: unknown[] = [auditorId];
      for (const [field, column] of Object.entries(profileFields) as [keyof typeof profileFields, string][]) {
        if (!Object.prototype.hasOwnProperty.call(proposed, field) || proposed[field] === undefined) continue;
        const next = normalizeText(proposed[field]);
        if (field === 'educationLevel' && (!next || !roleLevels.includes(next))) throw new Error('El nivel académico no es válido.');
        if (['jobTitle', 'profession', 'corporateEmail'].includes(field) && !next) throw new Error('Cargo, profesión y correo corporativo no pueden quedar vacíos.');
        if (field === 'corporateEmail' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next || '')) throw new Error('El correo corporativo no tiene un formato válido.');
        if (next !== normalizeText(current[column])) {
          changes[field] = next;
          values.push(next);
          assignments.push(`${column}=$${values.length}`);
        }
      }

      const hasSalaryInput = salaryFields.some((field) => Object.prototype.hasOwnProperty.call(proposed, field) && proposed[field] !== undefined);
      if (hasSalaryInput) {
        const salaryResult = await client.query(`SELECT base_salary,transportation_allowance,housing_allowance,bonus,salary_scale FROM salary_records WHERE auditor_id=$1 ORDER BY effective_from DESC,created_at DESC LIMIT 1`, [auditorId]);
        const previous = salaryResult.rows[0] || { base_salary: 0, transportation_allowance: 0, housing_allowance: 0, bonus: 0, salary_scale: null };
        const salaryColumn = {
          baseSalary: 'base_salary',
          transportationAllowance: 'transportation_allowance',
          housingAllowance: 'housing_allowance',
          bonus: 'bonus',
          salaryScale: 'salary_scale',
        } as const;
        const snapshot = {
          baseSalary: Number(previous.base_salary) || 0,
          transportationAllowance: Number(previous.transportation_allowance) || 0,
          housingAllowance: Number(previous.housing_allowance) || 0,
          bonus: Number(previous.bonus) || 0,
          salaryScale: previous.salary_scale as string | null,
        };
        for (const field of salaryFields) {
          if (!Object.prototype.hasOwnProperty.call(proposed, field) || proposed[field] === undefined) continue;
          if (field === 'salaryScale') {
            const nextScale = normalizeText(proposed[field]);
            if (nextScale !== snapshot.salaryScale) {
              changes[field] = nextScale;
              snapshot.salaryScale = nextScale;
            }
          } else {
            const nextValue = Number(proposed[field]);
            if (!Number.isFinite(nextValue) || nextValue < 0 || nextValue > 1_000_000_000_000) throw new Error('El valor salarial debe ser un monto válido y no negativo.');
            const targetKey = field as Exclude<typeof field, 'salaryScale'>;
            if (nextValue !== snapshot[targetKey]) {
              changes[field] = nextValue;
              snapshot[targetKey] = nextValue;
            }
          }
        }
        if (salaryFields.some((field) => Object.prototype.hasOwnProperty.call(changes, field))) salarySnapshot = snapshot;
      }

      if (Object.keys(changes).length === 0) throw new Error('No hay campos modificados para registrar.');
      if (assignments.length) {
        assignments.push('updated_at=now()');
        await client.query(`UPDATE auditors SET ${assignments.join(',')} WHERE id=$1`, values);
      }
      persistedData = changes;
    }

    await client.query(`INSERT INTO change_requests (company_id,auditor_id,auditor_name,request_type,status,reason,submitted_by,submitted_by_name,proposed_data) VALUES ($1,$2,$3,$4,'registered',$5,$6,$7,$8)`, [companyId,auditorId,auditorName,novelty.type,novelty.reason,user.id,user.fullName,JSON.stringify(persistedData)]);

    if (novelty.type === 'create') {
      const p = proposed;
      const { rows } = await client.query(`INSERT INTO auditors (company_id,identification_number,full_name,job_title,corporate_email,personal_email,corporate_phone,personal_phone,profession,additional_education,education_level,birth_date,hire_date,vacation_date,gender,photo_path,employment_status) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'active') RETURNING id`, [companyId,p.documentNumber || `1085${Date.now()}`,novelty.auditorName,p.jobTitle || 'Analista',p.corporateEmail || `${Date.now()}@local.invalid`,p.personalEmail || null,p.corporatePhone || null,p.personalPhone || null,p.profession || 'Auditor',p.additionalEducation || null,p.educationLevel || 'Profesional',p.birthDate || '1995-05-15',p.hireDate || new Date().toISOString().slice(0,10),p.vacationDate || null,p.gender || 'M',novelty.auditorPhotoUrl || null]);
      auditorId = rows[0].id;
      if (user.canViewSalary && p.baseSalary !== undefined) await client.query(`INSERT INTO salary_records (auditor_id,base_salary,transportation_allowance,housing_allowance,bonus,salary_scale,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [auditorId,Number(p.baseSalary)||0,Number(p.transportationAllowance)||0,Number(p.housingAllowance)||0,Number(p.bonus)||0,p.salaryScale||null,user.id]);
    } else if (novelty.type === 'update' && salarySnapshot) {
      await client.query(`INSERT INTO salary_records (auditor_id,base_salary,transportation_allowance,housing_allowance,bonus,salary_scale,created_by) VALUES ($1,$2,$3,$4,$5,$6,$7)`, [auditorId,salarySnapshot.baseSalary,salarySnapshot.transportationAllowance,salarySnapshot.housingAllowance,salarySnapshot.bonus,salarySnapshot.salaryScale,user.id]);
    } else if (novelty.type === 'retire' && auditorId) {
      const { rowCount } = await client.query(`UPDATE auditors SET employment_status='inactive',updated_at=now() WHERE id=$1 AND company_id=$2`, [auditorId,companyId]);
      if (!rowCount) throw new Error('No se encontró el colaborador para registrar su retiro.');
    }

    await client.query('COMMIT');
    return NextResponse.json({ ok: true, proposedData: persistedData });
  } catch (error) {
    await client.query('ROLLBACK');
    const message = error instanceof Error ? error.message : 'No fue posible guardar la novedad.';
    console.error('Error guardando novedad PostgreSQL:', message);
    return NextResponse.json({ error: message }, { status: 400 });
  } finally { client.release(); }
}

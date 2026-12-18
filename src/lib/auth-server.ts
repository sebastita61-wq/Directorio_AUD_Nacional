import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { getPool } from '@/lib/db';

export const SESSION_COOKIE = 'auden_session';
const hash = (value: string) => createHash('sha256').update(value).digest('hex');

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  await getPool().query(`INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, now() + interval '12 hours')`, [userId, hash(token)]);
  return token;
}

export async function getCurrentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await getPool().query(`
    SELECT p.id, p.email, p.full_name, p.role, p.is_active,
           uca.company_id, uca.can_view_salary, c.name AS company_name
    FROM sessions s JOIN profiles p ON p.id = s.user_id
    LEFT JOIN user_company_access uca ON uca.user_id = p.id
    LEFT JOIN companies c ON c.id = uca.company_id
    WHERE s.token_hash = $1 AND s.expires_at > now() AND s.last_seen_at > now() - interval '15 minutes' AND p.is_active = true
    LIMIT 1`, [hash(token)]);
  if (!rows[0]) return null;
  const row = rows[0];
  const role = row.role;
  return {
    id: row.id, documentNumber: '', fullName: row.full_name, email: row.email,
    role, roleTitle: ({ super_admin: 'Super Administrador', company_director: 'Director de Zona', viewer: 'Consulta' } as Record<string, string>)[role],
    dbCompanyId: role === 'super_admin' ? null : row.company_id,
    companyId: role === 'super_admin' ? null : row.company_id === 'a0000000-0000-0000-0000-000000000001' ? 'comp-01' : row.company_id,
    companyName: role === 'super_admin' ? 'Red Nacional (Todas las Zonas)' : row.company_name,
    canViewSalary: role === 'super_admin' || role === 'company_director' || Boolean(row.can_view_salary),
  };
}

export function tokenHash(token: string) { return hash(token); }

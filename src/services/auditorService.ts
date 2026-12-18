import { Auditor, Company, ChangeRequest } from '@/types/auditor';

export async function fetchDirectoryFromDb() {
  const response = await fetch('/api/directory', { cache: 'no-store' });
  if (!response.ok) throw new Error(response.status === 401 ? 'La sesión expiró.' : 'No fue posible cargar los datos desde PostgreSQL local.');
  return response.json() as Promise<{ companies: Company[]; auditors: Auditor[]; novelties: ChangeRequest[] }>;
}

export async function fetchCompaniesFromDb(): Promise<Company[]> { return (await fetchDirectoryFromDb()).companies; }
export async function fetchAuditorsFromDb(): Promise<Auditor[]> { return (await fetchDirectoryFromDb()).auditors; }
export async function fetchNoveltiesFromDb(_canViewSalary = false): Promise<ChangeRequest[]> { return (await fetchDirectoryFromDb()).novelties; }

export async function saveNoveltyToDb(novelty: ChangeRequest): Promise<boolean> {
  const response = await fetch('/api/novelties', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(novelty) });
  return response.ok;
}

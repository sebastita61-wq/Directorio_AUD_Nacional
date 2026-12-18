import { Pool } from 'pg';

const globalForPg = globalThis as typeof globalThis & { audenPool?: Pool };

export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('Falta configurar DATABASE_URL para PostgreSQL local.');
  if (!globalForPg.audenPool) globalForPg.audenPool = new Pool({ connectionString: process.env.DATABASE_URL });
  return globalForPg.audenPool;
}

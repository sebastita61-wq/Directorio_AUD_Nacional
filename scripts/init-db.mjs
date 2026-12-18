import dotenv from 'dotenv';
import { readFile } from 'node:fs/promises';
import pg from 'pg';

dotenv.config({ path: '.env.local' });
const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error('Define DATABASE_URL en .env.local.');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
try {
  const sql = await readFile(new URL('../database/schema.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  console.log('Esquema Auden y datos base instalados en PostgreSQL.');
} finally { await pool.end(); }

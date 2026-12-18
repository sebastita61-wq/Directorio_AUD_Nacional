import pg from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const users = [
  { name: 'Julio Salinas', email: 'julio.salinas@estrategias.co', role: 'super_admin', env: 'AUDEN_JULIO_PASSWORD' },
  { name: 'Jorge Moreno', email: 'jorge.moreno@estrategias.co', role: 'super_admin', env: 'AUDEN_JORGE_PASSWORD' },
  { name: 'José Pantoja', email: 'jose.pantoja@supergirosnarino.co', role: 'company_director', env: 'AUDEN_JOSE_PASSWORD' },
];

try {
  for (const user of users) {
    const password = process.env[user.env];
    if (!password) throw new Error(`Define ${user.env} antes de aprovisionar usuarios.`);
    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(`INSERT INTO profiles(email,password_hash,full_name,role,is_active)
      VALUES ($1,$2,$3,$4,true) ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash,full_name=EXCLUDED.full_name,role=EXCLUDED.role,is_active=true,updated_at=now() RETURNING id`, [user.email,passwordHash,user.name,user.role]);
    if (user.role === 'company_director') {
      await pool.query(`INSERT INTO user_company_access(user_id,company_id,can_view_salary)
        SELECT $1,id,false FROM companies WHERE acronym='SSN'
        ON CONFLICT(user_id,company_id) DO UPDATE SET can_view_salary=false`, [rows[0].id]);
    }
    console.log(`Cuenta preparada: ${user.email} (${user.role})`);
  }
} finally { await pool.end(); }

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getPool } from '@/lib/db';
import { SESSION_COOKIE, tokenHash } from '@/lib/auth-server';

export async function POST() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  try {
    const result = await getPool().query(`UPDATE sessions SET last_seen_at=now() WHERE token_hash=$1 AND expires_at > now() AND last_seen_at > now() - interval '15 minutes'`, [tokenHash(token)]);
    return result.rowCount ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Sesión vencida' }, { status: 401 });
  } catch { return NextResponse.json({ error: 'PostgreSQL no disponible' }, { status: 503 }); }
}

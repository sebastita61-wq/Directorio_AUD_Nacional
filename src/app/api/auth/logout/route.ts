import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getPool } from '@/lib/db';
import { SESSION_COOKIE, tokenHash } from '@/lib/auth-server';

export async function POST() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    try { await getPool().query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash(token)]); } catch { /* Cookie is cleared even if PostgreSQL is unavailable. */ }
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 });
  return response;
}

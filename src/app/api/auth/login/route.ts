import { NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { getPool } from '@/lib/db';
import { createSession, SESSION_COOKIE } from '@/lib/auth-server';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    if (typeof email !== 'string' || typeof password !== 'string') return NextResponse.json({ error: 'Correo o contraseña incorrectos.' }, { status: 400 });
    const { rows } = await getPool().query('SELECT id, password_hash FROM profiles WHERE lower(email) = lower($1) AND is_active = true LIMIT 1', [email.trim()]);
    if (!rows[0] || !(await compare(password, rows[0].password_hash))) return NextResponse.json({ error: 'Correo o contraseña incorrectos.' }, { status: 401 });
    const token = await createSession(rows[0].id);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 12 * 60 * 60 });
    return response;
  } catch (error) {
    console.error('Error al iniciar sesión en PostgreSQL:', error);
    return NextResponse.json({ error: 'No fue posible conectar con PostgreSQL local.' }, { status: 503 });
  }
}

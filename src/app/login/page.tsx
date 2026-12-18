'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { useAuth, AuthUser } from '@/context/AuthContext';

export default function LoginPage() {
  const { login, user, isLoading, isRecovery, requestPasswordReset, updatePassword } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');
  const [isResetMode, setIsResetMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [welcomeUser, setWelcomeUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (!isLoading && user && !isRecovery) router.replace('/');
  }, [isLoading, user, isRecovery, router]);

  useEffect(() => {
    if (!welcomeUser) return;
    const timer = window.setTimeout(() => router.replace('/'), 1200);
    return () => window.clearTimeout(timer);
  }, [welcomeUser, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setErrorMsg('Ingresa tu correo y contraseña.');
      return;
    }
    setIsAuthenticating(true);
    setErrorMsg('');
    try {
      setWelcomeUser(await login(email, password));
      setPassword('');
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'No fue posible iniciar sesión.');
      setPassword('');
      setIsAuthenticating(false);
    }
  };

  const handlePasswordReset = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg('');
    setNotice('');
    try {
      await requestPasswordReset(email);
      setNotice('Si el correo pertenece a una cuenta, recibirás un enlace para restablecer la contraseña.');
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'No fue posible solicitar el enlace.');
    }
  };

  const handlePasswordUpdate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg('');
    if (newPassword.length < 12) {
      setErrorMsg('La nueva contraseña debe tener al menos 12 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }
    try {
      await updatePassword(newPassword);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'No fue posible actualizar la contraseña.');
    } finally {
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <main className="min-h-screen bg-transparent flex flex-col justify-center items-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-blue-900/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-sky-700/5 rounded-full blur-3xl pointer-events-none" />
      <section className="w-full max-w-md relative z-10">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-950 shadow-lg shadow-blue-950/20 mb-3">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-black text-blue-950 tracking-tight">Auden</h1>
          <p className="text-sm text-slate-600 mt-1">Talento y Auditoría</p>
        </header>

        <div className="bg-white border border-slate-200 rounded-3xl p-7 shadow-xl shadow-blue-950/5">
          {welcomeUser ? (
            <div className="py-7 text-center" role="status">
              <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-blue-950 text-white flex items-center justify-center font-bold text-xl">
                {welcomeUser.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('')}
              </div>
              <p className="text-sm text-slate-600">Sesión iniciada</p>
              <h2 className="text-xl font-bold text-blue-950 mt-1">Bienvenido, {welcomeUser.fullName}</h2>
              <p className="text-sm text-slate-500 mt-2">{welcomeUser.roleTitle}</p>
            </div>
          ) : isRecovery ? (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-blue-950">Crear nueva contraseña</h2>
                <p className="text-sm text-slate-600 mt-1">Elige una contraseña de al menos 12 caracteres.</p>
              </div>
              {errorMsg && <p className="mb-4 text-sm text-rose-800" role="alert">{errorMsg}</p>}
              <form onSubmit={handlePasswordUpdate} className="space-y-4" autoComplete="off">
                <input aria-label="Nueva contraseña" type="password" autoComplete="new-password" minLength={12} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20" placeholder="Nueva contraseña" />
                <input aria-label="Confirmar contraseña" type="password" autoComplete="new-password" minLength={12} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20" placeholder="Confirmar contraseña" />
                <button type="submit" className="w-full py-3 rounded-xl bg-blue-950 hover:bg-blue-900 text-white text-sm font-bold">Actualizar contraseña</button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-blue-950">Iniciar sesión</h2>
                <p className="text-sm text-slate-600 mt-1">Usa las credenciales de tu cuenta de Auden.</p>
              </div>

              {errorMsg && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {notice && <p className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-100 text-blue-950 text-sm" role="status">{notice}</p>}

              {isResetMode ? <form onSubmit={handlePasswordReset} className="space-y-4" autoComplete="off">
                <div>
                  <label htmlFor="reset-email" className="text-xs font-bold text-slate-700 block mb-1.5">Correo electrónico de la cuenta</label>
                  <input id="reset-email" name="email" type="email" required autoComplete="off" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900/20" />
                </div>
                <button type="submit" className="w-full py-3 rounded-xl bg-blue-950 hover:bg-blue-900 text-white text-sm font-bold">Enviar enlace</button>
                <button type="button" onClick={() => { setIsResetMode(false); setErrorMsg(''); setNotice(''); }} className="w-full py-2 text-sm text-blue-950 font-semibold">Volver al inicio de sesión</button>
              </form> : <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
                <div>
                  <label htmlFor="login-email" className="text-xs font-bold text-slate-700 block mb-1.5">Correo electrónico</label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="text-xs font-bold text-slate-700 block mb-1.5">Contraseña</label>
                  <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-xl px-3.5 focus-within:ring-2 focus-within:ring-blue-900/20 focus-within:border-blue-900">
                    <KeyRound className="w-4 h-4 text-slate-500 shrink-0" />
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="bg-transparent py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none w-full"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      aria-pressed={showPassword}
                      className="text-slate-500 hover:text-blue-950 transition p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isAuthenticating || isLoading}
                  className="w-full mt-2 py-3 px-4 rounded-xl bg-blue-950 hover:bg-blue-900 text-white text-sm font-bold transition flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <span>{isAuthenticating ? 'Validando credenciales…' : 'Ingresar a Auden'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => { setErrorMsg(''); setNotice('Solicita al administrador que restablezca tu contraseña en la base de datos local.'); }} className="w-full text-xs text-blue-900 hover:text-blue-700 font-semibold py-1">
                  ¿Olvidaste tu contraseña? Contacta al administrador
                </button>
              </form>
              }
            </>
          )}
        </div>

        <p className="text-center mt-5 text-xs text-slate-500">Acceso protegido para usuarios autorizados.</p>
      </section>
    </main>
  );
}

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  CreditCard,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  Building2,
  CheckCircle2,
  AlertCircle,
  UserCheck
} from 'lucide-react';
import { useAuth, AuthUser } from '@/context/AuthContext';

export default function LoginPage() {
  const { loginByCedula } = useAuth();
  const router = useRouter();

  const [cedula, setCedula] = useState('12345678');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Estados de animación
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [welcomeUser, setWelcomeUser] = useState<AuthUser | null>(null);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [progressWidth, setProgressWidth] = useState(15);

  const triggerWelcomeAnimation = (user: AuthUser) => {
    setWelcomeUser(user);
    setIsFadingOut(false);
    setProgressWidth(15);

    setTimeout(() => {
      setProgressWidth(100);
    }, 100);

    setTimeout(() => {
      setIsFadingOut(true);
    }, 3200);

    setTimeout(() => {
      router.push('/');
    }, 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cedula.trim()) {
      setErrorMsg('Por favor ingresa tu número de cédula.');
      return;
    }

    setIsAuthenticating(true);
    setErrorMsg('');

    try {
      const loggedUser = await loginByCedula(cedula);
      if (loggedUser) {
        triggerWelcomeAnimation(loggedUser);
      } else {
        setErrorMsg('Cédula no encontrada en el sistema.');
        setIsAuthenticating(false);
      }
    } catch {
      setErrorMsg('Ocurrió un error al autenticar. Inténtalo nuevamente.');
      setIsAuthenticating(false);
    }
  };

  const handleQuickAccess = (cedulaVal: string) => {
    setCedula(cedulaVal);
    setIsAuthenticating(true);
    setErrorMsg('');
    setTimeout(async () => {
      const user = await loginByCedula(cedulaVal);
      if (user) {
        triggerWelcomeAnimation(user);
      }
    }, 250);
  };

  const getFirstName = (fullName: string) => {
    const parts = fullName.trim().split(' ');
    return parts[0] || fullName;
  };

  return (
    <div className="min-h-screen bg-[#070b14] flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* VISTA DE BIENVENIDA CON ANIMACIÓN DE 4 SEGUNDOS, NEÓN SUAVE Y DESVANECIDO */}
      {welcomeUser ? (
        <div
          className={`w-full max-w-md bg-[#0e1526] border border-blue-500/40 rounded-3xl p-8 shadow-2xl shadow-blue-500/20 text-center relative z-20 transition-all duration-700 ease-in-out ${
            isFadingOut
              ? 'opacity-0 scale-95 translate-y-2'
              : 'opacity-100 scale-100 translate-y-0 animate-in zoom-in-95 duration-500'
          }`}
        >
          {/* Avatar con halo brillante y check con encendido neón suave */}
          <div className="relative inline-flex items-center justify-center mb-5">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 p-0.5 shadow-xl shadow-blue-500/30">
              <div className="w-full h-full bg-[#0a0f1d] rounded-[22px] flex items-center justify-center font-bold text-2xl text-white">
                {welcomeUser.fullName.split(' ').map((w) => w[0]).filter(Boolean).slice(0, 2).join('')}
              </div>
            </div>

            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border border-emerald-300/40 flex items-center justify-center text-white neon-check transition-all">
              <CheckCircle2 className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Saludo dinámico */}
          <div className="space-y-1.5 mb-6">
            <span className="px-3.5 py-1 rounded-full text-xs font-bold bg-blue-500/15 text-sky-400 border border-blue-500/30 inline-block mb-1 shadow-sm">
              {welcomeUser.role === 'super_admin' ? 'Super Administrador' : 'Director de Zona'}
            </span>
            <h2 className="text-2xl font-black text-white tracking-tight">
              ¡Bienvenido, {getFirstName(welcomeUser.fullName)}!
            </h2>
            <p className="text-xs text-slate-200 font-semibold">
              {welcomeUser.fullName.toLowerCase().includes('julio') || welcomeUser.id === 'user-admin-julio'
                ? 'Director de Auditoria EE'
                : welcomeUser.roleTitle}
            </p>
            <p className="text-[11px] text-slate-400">
              {welcomeUser.companyName}
            </p>
          </div>

          {/* Barra de progreso */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Cargando plataforma de auditoría...</span>
              <span className="text-sky-400 font-bold">{progressWidth}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#141e33] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400 rounded-full transition-all duration-[3100ms] ease-out"
                style={{ width: `${progressWidth}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        /* FORMULARIO DE LOGIN POR CÉDULA */
        <div className="w-full max-w-md relative z-10 animate-in fade-in duration-300">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 shadow-xl shadow-blue-500/25 mb-3 border border-white/10">
              <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">AuditNet</h1>
            <p className="text-xs text-slate-400 mt-1">
              Plataforma Centralizada de Gestión y Directorio de Auditores
            </p>
          </div>

          <div className="bg-[#0e1526] border border-[#1b253b] rounded-3xl p-7 shadow-2xl shadow-black/50 backdrop-blur-sm">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white">Ingreso al Sistema</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Ingresa con tu número de cédula de ciudadanía
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Número de Cédula (Sin puntos)
                </label>
                <div className="flex items-center gap-2.5 bg-[#121929] border border-[#1d273a] rounded-xl px-3.5 py-2.5 focus-within:border-blue-500 transition">
                  <CreditCard className="w-4 h-4 text-sky-400 shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder="Ej. 12345678, 10101010 o 13062539"
                    value={cedula}
                    onChange={(e) => setCedula(e.target.value)}
                    className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-full"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Contraseña
                  </label>
                  <span className="text-[10px] text-slate-400">Protegida</span>
                </div>

                <div className="flex items-center gap-2.5 bg-[#121929] border border-[#1d273a] rounded-xl px-3.5 py-2.5 focus-within:border-blue-500 transition">
                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none w-full"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-white transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full mt-2 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                <span>{isAuthenticating ? 'Validando Cédula...' : 'Ingresar al Directorio'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Accesos Rápidos de Prueba para los 2 Roles */}
            <div className="mt-6 pt-5 border-t border-[#182338]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5 text-center">
                Accesos de Prueba por Cédula
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickAccess('12345678')}
                  className="p-2.5 rounded-xl bg-[#121929] hover:bg-[#18233a] border border-[#1e2a42] text-left transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-white group-hover:text-sky-300">
                      Sebastián
                    </span>
                    <Sparkles className="w-3 h-3 text-sky-400" />
                  </div>
                  <p className="text-[10px] text-slate-400">Super Admin</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickAccess('10101010')}
                  className="p-2.5 rounded-xl bg-[#121929] hover:bg-[#18233a] border border-[#1e2a42] text-left transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-white group-hover:text-sky-300">
                      Julio
                    </span>
                    <Sparkles className="w-3 h-3 text-sky-400" />
                  </div>
                  <p className="text-[10px] text-slate-400">Super Admin</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickAccess('13062539')}
                  className="p-2.5 rounded-xl bg-[#121929] hover:bg-[#18233a] border border-[#1e2a42] text-left transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-white group-hover:text-sky-300 truncate">
                      Jose Pantoja
                    </span>
                    <Building2 className="w-3 h-3 text-indigo-400 shrink-0" />
                  </div>
                  <p className="text-[10px] text-slate-400">Director Zona SSN</p>
                </button>
              </div>
            </div>
          </div>

          <div className="text-center mt-6 text-[11px] text-slate-400 space-y-1">
            <p className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Seguridad Row Level Security (RLS) habilitada</span>
            </p>
            <p>Cumplimiento normativo Protección de Datos Personales • Ley 1581 de 2012</p>
          </div>
        </div>
      )}
    </div>
  );
}

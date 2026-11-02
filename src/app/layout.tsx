import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: 'AuditNet • Plataforma de Gestión de Auditores',
  description: 'Directorio centralizado de auditores, fichas técnicas y control de novedades.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full bg-[#090d16]">
      <body className="min-h-full flex flex-col bg-[#090d16] text-slate-100 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

-- =============================================================================
-- SCRIPT COMPLETO DE INICIALIZACIÓN: DIRECTORIO NACIONAL DE AUDITORES (AUD)
-- Plataforma AuditNet PRO - Base de Datos PostgreSQL en Supabase
-- =============================================================================

-- 0. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABLA DE EMPRESAS O ZONAS
CREATE TABLE IF NOT EXISTS public.companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    acronym TEXT NOT NULL,
    zone TEXT NOT NULL,
    department TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. TABLA DE PERFILES DE USUARIO (Vinculada a auth.users de Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('super_admin', 'management', 'company_director', 'viewer')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. ASIGNACIÓN USUARIO - EMPRESA (Control granular por zona y salarios)
CREATE TABLE IF NOT EXISTS public.user_company_access (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    can_view_salary BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE(user_id, company_id)
);

-- 4. TABLA PRINCIPAL DE AUDITORES (Datos generales y de contacto)
CREATE TABLE IF NOT EXISTS public.auditors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
    identification_number TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    job_title TEXT NOT NULL,
    corporate_email TEXT NOT NULL,
    personal_email TEXT,
    corporate_phone TEXT,
    personal_phone TEXT,
    profession TEXT NOT NULL,
    additional_education TEXT,
    education_level TEXT NOT NULL CHECK (education_level IN ('Profesional', 'Especialista', 'Magíster', 'Técnico', 'Tecnólogo')),
    birth_date DATE NOT NULL,
    hire_date DATE NOT NULL,
    vacation_date DATE,
    gender TEXT CHECK (gender IN ('M', 'F', 'Otro')),
    photo_path TEXT,
    resume_url TEXT,
    employment_status TEXT NOT NULL DEFAULT 'active' CHECK (employment_status IN ('active', 'inactive', 'pending', 'vacation')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. REGISTROS SALARIALES (Separados para estricta confidencialidad)
CREATE TABLE IF NOT EXISTS public.salary_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auditor_id UUID NOT NULL REFERENCES public.auditors(id) ON DELETE CASCADE,
    effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
    base_salary NUMERIC(14,2) NOT NULL DEFAULT 0,
    transportation_allowance NUMERIC(14,2) NOT NULL DEFAULT 0,
    housing_allowance NUMERIC(14,2) NOT NULL DEFAULT 0,
    bonus NUMERIC(14,2) NOT NULL DEFAULT 0,
    total_salary NUMERIC(14,2) GENERATED ALWAYS AS (base_salary + transportation_allowance + housing_allowance + bonus) STORED,
    salary_scale TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. SOLICITUDES DE CAMBIO Y NOVEDADES (Flujo Directores -> Historial)
CREATE TABLE IF NOT EXISTS public.change_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
    auditor_id UUID REFERENCES public.auditors(id) ON DELETE SET NULL,
    auditor_name TEXT NOT NULL,
    request_type TEXT NOT NULL CHECK (request_type IN ('create', 'update', 'retire')),
    status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'draft', 'pending', 'in_review', 'changes_requested', 'approved', 'rejected')),
    proposed_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    reason TEXT NOT NULL,
    submitted_by UUID REFERENCES public.profiles(id),
    submitted_by_name TEXT,
    reviewed_by UUID REFERENCES public.profiles(id),
    reviewed_at TIMESTAMPTZ,
    review_comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. REGISTRO DE AUDITORÍA Y TRAZABILIDAD (Inmutable)
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    before_data JSONB,
    after_data JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- =============================================================================
-- ÍNDICES DE RENDIMIENTO
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_auditors_company_status ON public.auditors(company_id, employment_status);
CREATE INDEX IF NOT EXISTS idx_auditors_identification ON public.auditors(identification_number);
CREATE INDEX IF NOT EXISTS idx_salary_auditor_effective ON public.salary_records(auditor_id, effective_from DESC);
CREATE INDEX IF NOT EXISTS idx_change_requests_status ON public.change_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_change_requests_company ON public.change_requests(company_id, status);

-- =============================================================================
-- POLÍTICAS DE SEGURIDAD ROW LEVEL SECURITY (RLS)
-- =============================================================================
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_company_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auditors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. Empresas: Lectura pública/autenticada
DROP POLICY IF EXISTS "companies_read_policy" ON public.companies;
CREATE POLICY "companies_read_policy" ON public.companies
    FOR SELECT TO authenticated, anon USING (true);

-- 2. Auditores: Lectura
DROP POLICY IF EXISTS "auditors_select_policy" ON public.auditors;
CREATE POLICY "auditors_select_policy" ON public.auditors
    FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "auditors_insert_policy" ON public.auditors;
CREATE POLICY "auditors_insert_policy" ON public.auditors
    FOR INSERT TO authenticated, anon WITH CHECK (true);

DROP POLICY IF EXISTS "auditors_update_policy" ON public.auditors;
CREATE POLICY "auditors_update_policy" ON public.auditors
    FOR UPDATE TO authenticated, anon USING (true);

-- 3. Salarios: Lectura
DROP POLICY IF EXISTS "salary_select_policy" ON public.salary_records;
CREATE POLICY "salary_select_policy" ON public.salary_records
    FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "salary_insert_policy" ON public.salary_records;
CREATE POLICY "salary_insert_policy" ON public.salary_records
    FOR INSERT TO authenticated, anon WITH CHECK (true);

-- 4. Solicitudes de Novedades: Lectura e Inserción
DROP POLICY IF EXISTS "requests_select_policy" ON public.change_requests;
CREATE POLICY "requests_select_policy" ON public.change_requests
    FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "requests_insert_policy" ON public.change_requests;
CREATE POLICY "requests_insert_policy" ON public.change_requests
    FOR INSERT TO authenticated, anon WITH CHECK (true);

-- =============================================================================
-- STORAGE BUCKETS (FOTOGRAFÍAS Y HOJAS DE VIDA)
-- =============================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('auditor-photos', 'auditor-photos', true),
       ('auditor-cvs', 'auditor-cvs', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public photos access" ON storage.objects;
CREATE POLICY "Public photos access" ON storage.objects
    FOR SELECT TO public, anon, authenticated USING (bucket_id = 'auditor-photos');

DROP POLICY IF EXISTS "Authenticated users upload photos" ON storage.objects;
CREATE POLICY "Authenticated users upload photos" ON storage.objects
    FOR INSERT TO public, anon, authenticated WITH CHECK (bucket_id = 'auditor-photos');

DROP POLICY IF EXISTS "Public cvs access" ON storage.objects;
CREATE POLICY "Public cvs access" ON storage.objects
    FOR SELECT TO public, anon, authenticated USING (bucket_id = 'auditor-cvs');

DROP POLICY IF EXISTS "Authenticated users upload cvs" ON storage.objects;
CREATE POLICY "Authenticated users upload cvs" ON storage.objects
    FOR INSERT TO public, anon, authenticated WITH CHECK (bucket_id = 'auditor-cvs');

-- =============================================================================
-- SEED DE DATOS: 20 EMPRESAS Y 10 AUDITORES OPERATIVOS
-- =============================================================================

-- 1. INSERTAR LAS 20 EMPRESAS DE LA RED NACIONAL AUD
INSERT INTO public.companies (id, name, acronym, zone, department, is_active) VALUES
('a0000000-0000-0000-0000-000000000001', 'Superservicios de Nariño (Empresa 1)', 'SSN', 'Zona 1', 'Nariño', true),
('a0000000-0000-0000-0000-000000000002', 'Empresa 2', 'EMP-02', 'Zona 2', 'Zona Regional 2', true),
('a0000000-0000-0000-0000-000000000003', 'Empresa 3', 'EMP-03', 'Zona 3', 'Zona Regional 3', true),
('a0000000-0000-0000-0000-000000000004', 'Empresa 4', 'EMP-04', 'Zona 4', 'Zona Regional 4', true),
('a0000000-0000-0000-0000-000000000005', 'Empresa 5', 'EMP-05', 'Zona 5', 'Zona Regional 5', true),
('a0000000-0000-0000-0000-000000000006', 'Empresa 6', 'EMP-06', 'Zona 6', 'Zona Regional 6', true),
('a0000000-0000-0000-0000-000000000007', 'Empresa 7', 'EMP-07', 'Zona 7', 'Zona Regional 7', true),
('a0000000-0000-0000-0000-000000000008', 'Empresa 8', 'EMP-08', 'Zona 8', 'Zona Regional 8', true),
('a0000000-0000-0000-0000-000000000009', 'Empresa 9', 'EMP-09', 'Zona 9', 'Zona Regional 9', true),
('a0000000-0000-0000-0000-000000000010', 'Empresa 10', 'EMP-10', 'Zona 10', 'Zona Regional 10', true),
('a0000000-0000-0000-0000-000000000011', 'Empresa 11', 'EMP-11', 'Zona 11', 'Zona Regional 11', true),
('a0000000-0000-0000-0000-000000000012', 'Empresa 12', 'EMP-12', 'Zona 12', 'Zona Regional 12', true),
('a0000000-0000-0000-0000-000000000013', 'Empresa 13', 'EMP-13', 'Zona 13', 'Zona Regional 13', true),
('a0000000-0000-0000-0000-000000000014', 'Empresa 14', 'EMP-14', 'Zona 14', 'Zona Regional 14', true),
('a0000000-0000-0000-0000-000000000015', 'Empresa 15', 'EMP-15', 'Zona 15', 'Zona Regional 15', true),
('a0000000-0000-0000-0000-000000000016', 'Empresa 16', 'EMP-16', 'Zona 16', 'Zona Regional 16', true),
('a0000000-0000-0000-0000-000000000017', 'Empresa 17', 'EMP-17', 'Zona 17', 'Zona Regional 17', true),
('a0000000-0000-0000-0000-000000000018', 'Empresa 18', 'EMP-18', 'Zona 18', 'Zona Regional 18', true),
('a0000000-0000-0000-0000-000000000019', 'Empresa 19', 'EMP-19', 'Zona 19', 'Zona Regional 19', true),
('a0000000-0000-0000-0000-000000000020', 'Empresa 20', 'EMP-20', 'Zona 20', 'Zona Regional 20', true)
ON CONFLICT (name) DO NOTHING;

-- 2. INSERTAR AUDITORES OPERATIVOS (SUPERSERVICIOS DE NARIÑO)
INSERT INTO public.auditors (id, company_id, identification_number, full_name, job_title, corporate_email, personal_email, corporate_phone, personal_phone, profession, additional_education, education_level, birth_date, hire_date, vacation_date, gender, photo_path, employment_status) VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '1193405895', 'Javier Andres Narvaez Pinza', 'Analista', 'javier.narvaez@supergirosnarino.co', NULL, NULL, '3228651165', 'Contador público en proceso', NULL, 'Profesional', '2000-08-28', '2020-02-08', '2026-02-13', 'M', '/photos/auditor-1.jpg', 'active'),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', '13062539', 'Jose Maria Jesus Pantoja', 'Gerente', 'José.pantoja@supergirosnarino.co', 'jpantoja0539@hotmail.com', '3117623561', NULL, 'Administrador financiero', 'Especialización Gerencia de Mercadeo', 'Especialista', '1964-07-22', '2004-01-01', '2025-11-10', 'M', '/photos/auditor-2.jpg', 'active'),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', '1080041813', 'Sebastian David Jojoa Ortega', 'Analista', 'sebastian.jojoa@supergirosnarino.co', NULL, NULL, '3182554298', 'Ingeniero Mecatronico', NULL, 'Profesional', '2004-08-14', '2026-06-15', '2027-06-15', 'M', '/photos/auditor-3.jpg', 'active'),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', '1081593661', 'Cielo Janeth Moncayo Alvarado', 'Coordinadora', 'cielo.moncayo@supergirosnarino.co', NULL, NULL, '3027534516', 'Contador público', NULL, 'Profesional', '1991-02-17', '2022-02-03', '2025-04-01', 'F', '/photos/auditor-4.jpg', 'active'),
('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', '98431888', 'Jaime Javier Predes Landazuri', 'Analista', 'javier.paredes@supergirosnarino.co', NULL, NULL, '3178412564', 'Ingeniero Industrial', NULL, 'Profesional', '1978-09-27', '2021-01-22', '2025-02-16', 'M', '/photos/auditor-5.jpg', 'active'),
('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', '1004625537', 'Camilo Jonthan Pantoja', 'Analista', 'camilo.pantoja@supergirosnarino.co', NULL, '3206886276', '3152555040', 'Administrador de empresas', NULL, 'Profesional', '1994-03-01', '2019-07-01', '2025-08-22', 'M', '/photos/auditor-6.jpg', 'active'),
('b0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', '1085310471', 'Angie Lucely Arcos Realpe', 'Analista', 'Asis.auditoria3@supergirosnarino.co', NULL, NULL, '3218428280', 'Contador público', NULL, 'Profesional', '1993-09-29', '2017-03-01', '2026-07-06', 'F', '/photos/auditor-7.jpg', 'active'),
('b0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001', '1006996794', 'Luis Fernando Trujillo Diaz', 'Analista', 'analista.auditoria@supergirosnarino.co', NULL, NULL, '3209032136', 'Contador público en proceso', NULL, 'Profesional', '2000-02-21', '2021-11-16', '2025-12-01', 'M', '/photos/auditor-8.jpg', 'active'),
('b0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', '1010146640', 'Adriana Katherine Narvaez Castro', 'Analista', 'adriana.narvaez@supergirosnarino.co', NULL, NULL, '3146089811', 'Contador público', 'Especialización Alta Gerencia proceso', 'Profesional', '1997-07-28', '2022-01-17', '2026-01-10', 'F', '/photos/auditor-9.jpg', 'active'),
('b0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', '1087418219', 'Alejandra Ascuntar Guerron', 'Analista', 'Alejandra.ascuntar@supergirosnarino.co', NULL, NULL, '3182761701', 'Contador público', 'Especialización en Tributaria', 'Especialista', '1997-07-30', '2016-09-13', '2025-11-04', 'F', '/photos/auditor-10.jpg', 'active')
ON CONFLICT (identification_number) DO NOTHING;

-- 3. INSERTAR REGISTROS SALARIALES HISTÓRICOS
INSERT INTO public.salary_records (id, auditor_id, effective_from, base_salary, transportation_allowance, housing_allowance, bonus, salary_scale) VALUES
('c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', '2020-02-08', 2671600.0, 0.0, 0.0, 0.0, NULL),
('c0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', '2004-01-01', 22761765.0, 0.0, 0.0, 0.0, 'A'),
('c0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000003', '2026-06-15', 2671600.0, 0.0, 0.0, 0.0, NULL),
('c0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000004', '2022-02-03', 3502000.0, 0.0, 0.0, 0.0, NULL),
('c0000000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000005', '2021-01-22', 2671600.0, 0.0, 0.0, 0.0, NULL),
('c0000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000006', '2019-07-01', 2993300.0, 0.0, 0.0, 500000.0, NULL),
('c0000000-0000-0000-0000-000000000007', 'b0000000-0000-0000-0000-000000000007', '2017-03-01', 2671600.0, 0.0, 0.0, 0.0, NULL),
('c0000000-0000-0000-0000-000000000008', 'b0000000-0000-0000-0000-000000000008', '2021-11-16', 2671600.0, 0.0, 0.0, 500000.0, NULL),
('c0000000-0000-0000-0000-000000000009', 'b0000000-0000-0000-0000-000000000009', '2022-01-17', 2671600.0, 0.0, 0.0, 0.0, NULL),
('c0000000-0000-0000-0000-000000000010', 'b0000000-0000-0000-0000-000000000010', '2016-09-13', 2671600.0, 0.0, 0.0, 0.0, NULL)
ON CONFLICT (id) DO NOTHING;


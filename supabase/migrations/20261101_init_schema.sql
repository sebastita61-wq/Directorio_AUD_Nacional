-- =============================================================================
-- MIGRACIÓN INICIAL: PLATAFORMA DE GESTIÓN DE AUDITORES
-- Compatible con PostgreSQL 15+ y Supabase RLS
-- =============================================================================

-- Extensiones necesarias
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

-- 6. SOLICITUDES DE CAMBIO Y NOVEDADES (Flujo Directores -> Administrador Central)
CREATE TABLE IF NOT EXISTS public.change_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE RESTRICT,
    auditor_id UUID REFERENCES public.auditors(id) ON DELETE SET NULL,
    auditor_name TEXT NOT NULL,
    request_type TEXT NOT NULL CHECK (request_type IN ('create', 'update', 'retire')),
    status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'draft', 'pending', 'in_review', 'changes_requested', 'approved', 'rejected')),
    proposed_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    reason TEXT NOT NULL,
    submitted_by UUID NOT NULL REFERENCES public.profiles(id),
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
CREATE INDEX IF NOT EXISTS idx_auditors_fullname ON public.auditors USING gin(to_tsvector('spanish', full_name));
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

-- 1. Empresas: Lectura para usuarios autenticados
CREATE POLICY "companies_read_policy" ON public.companies
    FOR SELECT TO authenticated USING (true);

-- 2. Auditores: Lectura según asignación o super admin
CREATE POLICY "auditors_select_policy" ON public.auditors
    FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'management')
        )
        OR
        EXISTS (
            SELECT 1 FROM public.user_company_access uca
            WHERE uca.user_id = auth.uid() AND uca.company_id = auditors.company_id
        )
    );

-- 3. Salarios: Restricción estricta (Solo super_admin o directores explícitamente autorizados)
CREATE POLICY "salary_select_policy" ON public.salary_records
    FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role = 'super_admin'
        )
        OR
        EXISTS (
            SELECT 1 FROM public.user_company_access uca
            JOIN public.auditors a ON a.company_id = uca.company_id
            WHERE uca.user_id = auth.uid() 
              AND a.id = salary_records.auditor_id
              AND uca.can_view_salary = true
        )
    );

-- 4. Solicitudes: Directores ven las de su empresa, administradores ven todas
CREATE POLICY "requests_select_policy" ON public.change_requests
    FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'management')
        )
        OR
        submitted_by = auth.uid()
        OR
        EXISTS (
            SELECT 1 FROM public.user_company_access uca
            WHERE uca.user_id = auth.uid() AND uca.company_id = change_requests.company_id
        )
    );

-- 5. Solicitudes: Inserción para usuarios autorizados en la empresa
CREATE POLICY "requests_insert_policy" ON public.change_requests
    FOR INSERT TO authenticated WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'management')
        )
        OR
        EXISTS (
            SELECT 1 FROM public.user_company_access uca
            WHERE uca.user_id = auth.uid() AND uca.company_id = change_requests.company_id
        )
    );

-- =============================================================================
-- CONFIGURACIÓN DE STORAGE (FOTOS Y HOJAS DE VIDA)
-- =============================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('auditor-photos', 'auditor-photos', true),
       ('auditor-cvs', 'auditor-cvs', false)
ON CONFLICT (id) DO NOTHING;

-- Políticas de Storage
CREATE POLICY "Public photos access" ON storage.objects
    FOR SELECT TO public USING (bucket_id = 'auditor-photos');

CREATE POLICY "Authenticated users upload photos" ON storage.objects
    FOR INSERT TO authenticated WITH CHECK (bucket_id = 'auditor-photos');

CREATE POLICY "Authenticated users access cvs" ON storage.objects
    FOR SELECT TO authenticated USING (bucket_id = 'auditor-cvs');

CREATE POLICY "Authenticated users upload cvs" ON storage.objects
    FOR INSERT TO authenticated WITH CHECK (bucket_id = 'auditor-cvs');


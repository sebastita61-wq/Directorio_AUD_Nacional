-- =============================================================================
-- SEED OFICIAL: 20 EMPRESAS / ZONAS Y 10 AUDITORES BASE DE NARIÑO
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
('b0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', '1087418219', 'Alejandra Ascuntar Guerron', 'Analista', 'Alejandra.ascuntar@supergirosnarino.co', NULL, NULL, '3182761701', 'Contador público', 'Especialización en Tributaria', 'Especialista', '1997-07-30', '2016-09-13', '2025-11-04', 'F', '/photos/auditor-10.jpg', 'active');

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
('c0000000-0000-0000-0000-000000000010', 'b0000000-0000-0000-0000-000000000010', '2016-09-13', 2671600.0, 0.0, 0.0, 0.0, NULL);

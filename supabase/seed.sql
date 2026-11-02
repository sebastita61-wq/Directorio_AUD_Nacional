-- SEED INICIAL: EMPRESAS Y AUDITORES BASE

-- Insertar Empresa SSN
INSERT INTO public.companies (id, name, acronym, zone, department, is_active) VALUES
('a0000000-0000-0000-0000-000000000001', 'Superservicios de Nariño', 'SSN', 'Zona Sur', 'Nariño', true)
ON CONFLICT (name) DO NOTHING;

-- Insertar Auditores
INSERT INTO public.auditors (id, company_id, identification_number, full_name, job_title, corporate_email, personal_email, corporate_phone, personal_phone, profession, additional_education, education_level, birth_date, hire_date, vacation_date, gender, photo_path, employment_status) VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '1193405895', 'Javier Andres Narvaez Pinza', 'Analista', 'javier.narvaez@supergirosnarino.co', NULL, NULL, '3228651165', 'Contador público en proceso', NULL, 'Profesional', '2000-08-28', '2020-02-08', '2026-02-13', 'M', '/avatars/avatar-1.svg', 'active'),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', '13062539', 'Jose Maria Jesus Pantoja', 'Gerente', 'José.pantoja@supergirosnarino.co', 'jpantoja0539@hotmail.com', '3117623561', NULL, 'Administrador financiero', 'Especialización Gerencia de Mercadeo', 'Especialista', '1964-07-22', '2004-01-01', '2025-11-10', 'M', '/avatars/avatar-2.svg', 'active'),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', '1080041813', 'Sebastian David Jojoa Ortega', 'Analista', 'sebastian.jojoa@supergirosnarino.co', NULL, NULL, '3182554298', 'Ingeniero Mecatronico', NULL, 'Profesional', '2004-08-14', '2026-06-15', '2027-06-15', 'M', '/avatars/avatar-3.svg', 'active'),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', '1081593661', 'Cielo Janeth Moncayo Alvarado', 'Coordinadora', 'cielo.moncayo@supergirosnarino.co', NULL, NULL, '3027534516', 'Contador público', NULL, 'Profesional', '1991-02-17', '2022-02-03', '2025-04-01', 'F', '/avatars/avatar-4.svg', 'active'),
('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', '98431888', 'Jaime Javier Predes Landazuri', 'Analista', 'javier.paredes@supergirosnarino.co', NULL, NULL, '3178412564', 'Ingeniero Industrial', NULL, 'Profesional', '1978-09-27', '2021-01-22', '2025-02-16', 'M', '/avatars/avatar-5.svg', 'active'),
('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', '1004625537', 'Camilo Jonthan Pantoja', 'Analista', 'camilo.pantoja@supergirosnarino.co', NULL, '3206886276', '3152555040', 'Administrador de empresas', NULL, 'Profesional', '1994-03-01', '2019-07-01', '2025-08-22', 'M', '/avatars/avatar-6.svg', 'active'),
('b0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', '1085310471', 'Angie Lucely Arcos Realpe', 'Analista', 'Asis.auditoria3@supergirosnarino.co', NULL, NULL, '3218428280', 'Contador público', NULL, 'Profesional', '1993-09-29', '2017-03-01', '2026-07-06', 'F', '/avatars/avatar-7.svg', 'active'),
('b0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001', '1006996794', 'Luis Fernando Trujillo Diaz', 'Analista', 'analista.auditoria@supergirosnarino.co', NULL, NULL, '3209032136', 'Contador público en proceso', NULL, 'Profesional', '2000-02-21', '2021-11-16', '2025-12-01', 'M', '/avatars/avatar-8.svg', 'active'),
('b0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', '1010146640', 'Adriana Katherine Narvaez Castro', 'Analista', 'adriana.narvaez@supergirosnarino.co', NULL, NULL, '3146089811', 'Contador público', 'Especialización Alta Gerencia proceso', 'Profesional', '1997-07-28', '2022-01-17', '2026-01-10', 'F', '/avatars/avatar-9.svg', 'active'),
('b0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', '1087418219', 'Alejandra Ascuntar Guerron', 'Analista', 'Alejandra.ascuntar@supergirosnarino.co', NULL, NULL, '3182761701', 'Contador público', 'Especialización en Tributaria', 'Especialista', '1997-07-30', '2016-09-13', '2025-11-04', 'F', '/avatars/avatar-10.svg', 'active');

-- Insertar Registros Salariales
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
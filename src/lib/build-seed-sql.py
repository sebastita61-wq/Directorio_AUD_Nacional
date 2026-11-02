import openpyxl

wb = openpyxl.load_workbook(r'C:\Users\Sebastián\Documents\Proyecto_Directorio_AUD\01_Requerimientos\Ejemplo datos.xlsx', data_only=True)
ws = wb.active

sql_lines = [
    "-- =============================================================================",
    "-- SEED OFICIAL: 20 EMPRESAS / ZONAS Y 10 AUDITORES BASE DE NARIÑO",
    "-- =============================================================================",
    "",
    "-- 1. INSERTAR LAS 20 EMPRESAS DE LA RED NACIONAL AUD",
    "INSERT INTO public.companies (id, name, acronym, zone, department, is_active) VALUES"
]

companies_values = []
# Empresa 1
companies_values.append("('a0000000-0000-0000-0000-000000000001', 'Superservicios de Nariño (Empresa 1)', 'SSN', 'Zona 1', 'Nariño', true)")

# Empresas 2 a 20
for i in range(2, 21):
    comp_id = f"a0000000-0000-0000-0000-{i:012d}"
    comp_name = f"Empresa {i}"
    comp_acronym = f"EMP-{i:02d}"
    comp_zone = f"Zona {i}"
    comp_dept = f"Zona Regional {i}"
    companies_values.append(f"('{comp_id}', '{comp_name}', '{comp_acronym}', '{comp_zone}', '{comp_dept}', true)")

sql_lines.append(",\n".join(companies_values) + "\nON CONFLICT (name) DO NOTHING;\n")

# 2. INSERTAR AUDITORES DE PRUEBA OFICIALES
sql_lines.append("-- 2. INSERTAR AUDITORES OPERATIVOS (SUPERSERVICIOS DE NARIÑO)")
sql_lines.append("INSERT INTO public.auditors (id, company_id, identification_number, full_name, job_title, corporate_email, personal_email, corporate_phone, personal_phone, profession, additional_education, education_level, birth_date, hire_date, vacation_date, gender, photo_path, employment_status) VALUES")

aud_inserts = []
sal_inserts = []

for r in range(2, ws.max_row + 1):
    idx = r - 1
    aud_id = f'b0000000-0000-0000-0000-{idx:012d}'
    cc = str(ws.cell(r, 3).value or '').strip()
    nombre = str(ws.cell(r, 4).value or '').strip().replace("'", "''")
    cargo = str(ws.cell(r, 5).value or '').strip().replace("'", "''")
    email_corp = str(ws.cell(r, 6).value or '').strip().replace("'", "''")
    email_pers = str(ws.cell(r, 7).value or '').strip().replace("'", "''")
    email_pers_sql = f"'{email_pers}'" if email_pers.lower() not in ['', 'null', 'none'] else "NULL"
    tel_corp = str(ws.cell(r, 8).value or '').strip()
    tel_corp_sql = f"'{tel_corp}'" if tel_corp.upper() != 'NO' and tel_corp else "NULL"
    tel_pers = str(ws.cell(r, 9).value or '').strip()
    tel_pers_sql = f"'{tel_pers}'" if tel_pers.upper() != 'NO' and tel_pers else "NULL"
    profesion = str(ws.cell(r, 10).value or '').strip().replace("'", "''")
    formacion_adic = str(ws.cell(r, 11).value or '').strip().replace("'", "''")
    form_adic_sql = f"'{formacion_adic}'" if formacion_adic.lower() != 'no' and formacion_adic else "NULL"
    nivel = str(ws.cell(r, 12).value or '').strip().capitalize()
    if nivel.lower() == 'profesional': nivel = 'Profesional'
    elif nivel.lower() == 'especialista': nivel = 'Especialista'

    def parse_d(v):
        if not v: return '1990-01-01'
        if hasattr(v, 'strftime'): return v.strftime('%Y-%m-%d')
        return str(v)[:10]

    f_nac = parse_d(ws.cell(r, 13).value)
    f_ing = parse_d(ws.cell(r, 14).value)
    f_vac = parse_d(ws.cell(r, 15).value) if ws.cell(r, 15).value else None
    f_vac_sql = f"'{f_vac}'" if f_vac else "NULL"
    
    escala = str(ws.cell(r, 18).value or '').strip()
    escala_sql = f"'{escala}'" if escala else "NULL"
    sal_base = float(ws.cell(r, 19).value or 0)
    rodamiento = float(ws.cell(r, 20).value or 0)
    aux_viv = float(ws.cell(r, 21).value or 0)
    bono = float(ws.cell(r, 22).value or 0)
    gender = 'M' if any(w in nombre.lower() for w in ['javier', 'jose', 'sebastian', 'jaime', 'camilo', 'luis']) else 'F'
    photo = f'/photos/auditor-{idx}.jpg'

    aud_inserts.append(
        f"('{aud_id}', 'a0000000-0000-0000-0000-000000000001', '{cc}', '{nombre}', '{cargo}', '{email_corp}', {email_pers_sql}, {tel_corp_sql}, {tel_pers_sql}, '{profesion}', {form_adic_sql}, '{nivel}', '{f_nac}', '{f_ing}', {f_vac_sql}, '{gender}', '{photo}', 'active')"
    )

    sal_id = f'c0000000-0000-0000-0000-{idx:012d}'
    sal_inserts.append(
        f"('{sal_id}', '{aud_id}', '{f_ing}', {sal_base}, {rodamiento}, {aux_viv}, {bono}, {escala_sql})"
    )

sql_lines.append(",\n".join(aud_inserts) + ";\n")

sql_lines.append("-- 3. INSERTAR REGISTROS SALARIALES HISTÓRICOS")
sql_lines.append("INSERT INTO public.salary_records (id, auditor_id, effective_from, base_salary, transportation_allowance, housing_allowance, bonus, salary_scale) VALUES")
sql_lines.append(",\n".join(sal_inserts) + ";\n")

with open(r'C:\Users\Sebastián\Documents\Proyecto_Directorio_AUD\03_Web_DirectorioAUD\supabase\seed.sql', 'w', encoding='utf-8') as f:
    f.write("\n".join(sql_lines))

print("seed.sql generado con éxito!")

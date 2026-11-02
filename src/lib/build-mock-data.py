import openpyxl, json

wb = openpyxl.load_workbook(r'C:\Users\Sebastián\Documents\Proyecto_Directorio_AUD\01_Requerimientos\Ejemplo datos.xlsx', data_only=True)
ws = wb.active

auditors = []
for r in range(2, ws.max_row + 1):
    empresa = ws.cell(r, 1).value or 'Superservicios de Nariño'
    sigla = ws.cell(r, 2).value or 'SSN'
    cc = str(ws.cell(r, 3).value or '').strip()
    nombre = str(ws.cell(r, 4).value or '').strip()
    cargo = str(ws.cell(r, 5).value or '').strip()
    email_corp = str(ws.cell(r, 6).value or '').strip()
    email_pers = str(ws.cell(r, 7).value or '').strip()
    if email_pers.lower() in ['', 'null', 'none']:
        email_pers = None
    tel_corp = str(ws.cell(r, 8).value or '').strip()
    tel_pers = str(ws.cell(r, 9).value or '').strip()
    profesion = str(ws.cell(r, 10).value or '').strip()
    formacion_adic = str(ws.cell(r, 11).value or '').strip()
    if formacion_adic.lower() == 'no':
        formacion_adic = None
    nivel = str(ws.cell(r, 12).value or '').strip().capitalize()
    if nivel.lower() == 'profesional':
        nivel = 'Profesional'
    elif nivel.lower() == 'especialista':
        nivel = 'Especialista'

    def parse_date(v):
        if not v: return None
        if hasattr(v, 'strftime'): return v.strftime('%Y-%m-%d')
        return str(v)[:10]

    f_nac = parse_date(ws.cell(r, 13).value)
    f_ing = parse_date(ws.cell(r, 14).value)
    f_vac = parse_date(ws.cell(r, 15).value)
    dia_cumple = int(ws.cell(r, 16).value or 0)
    mes_cumple = str(ws.cell(r, 17).value or '').strip()
    escala = str(ws.cell(r, 18).value or '').strip() or None
    sal_base = float(ws.cell(r, 19).value or 0)
    rodamiento = float(ws.cell(r, 20).value or 0)
    aux_viv = float(ws.cell(r, 21).value or 0)
    bono = float(ws.cell(r, 22).value or 0)
    total = float(ws.cell(r, 23).value or (sal_base + rodamiento + aux_viv + bono))
    
    idx = r - 1
    auditors.append({
        'id': f'aud-{idx:03d}',
        'companyId': 'comp-ssn',
        'companyName': empresa,
        'companyAcronym': sigla,
        'documentNumber': cc,
        'fullName': nombre,
        'jobTitle': cargo,
        'corporateEmail': email_corp,
        'personalEmail': email_pers,
        'corporatePhone': tel_corp if tel_corp.upper() != 'NO' else None,
        'personalPhone': tel_pers if tel_pers.upper() != 'NO' else None,
        'profession': profesion,
        'additionalEducation': formacion_adic,
        'educationLevel': nivel,
        'birthDate': f_nac,
        'hireDate': f_ing,
        'vacationDate': f_vac,
        'birthdayDay': dia_cumple,
        'birthdayMonth': mes_cumple,
        'salaryScale': escala,
        'baseSalary': sal_base,
        'transportationAllowance': rodamiento,
        'housingAllowance': aux_viv,
        'bonus': bono,
        'totalSalary': total,
        'status': 'active',
        'photoUrl': f'/avatars/avatar-{idx}.svg',
        'gender': 'M' if any(w in nombre.lower() for w in ['javier', 'jose', 'sebastian', 'jaime', 'camilo', 'luis']) else 'F'
    })

companies = [
    { 'id': 'comp-ssn', 'name': 'Superservicios de Nariño', 'acronym': 'SSN', 'zone': 'Zona Sur', 'department': 'Nariño', 'isActive': True, 'auditorsCount': 10 },
    { 'id': 'comp-ggt', 'name': 'Gana Gana Tolima', 'acronym': 'GGT', 'zone': 'Zona Centro', 'department': 'Tolima', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-rec', 'name': 'Record Córdoba', 'acronym': 'REC', 'zone': 'Zona Norte', 'department': 'Córdoba', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-auv', 'name': 'Apuestas Unidas del Valle', 'acronym': 'AUV', 'zone': 'Zona Pacífico', 'department': 'Valle del Cauca', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-ac75', 'name': 'Apuestas Cúcuta 75', 'acronym': 'AC75', 'zone': 'Zona Nororiente', 'department': 'Norte de Santander', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-sra', 'name': 'Su Red Antioquia', 'acronym': 'SRA', 'zone': 'Zona Noroccidente', 'department': 'Antioquia', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-jerc', 'name': 'Jer Cauca', 'acronym': 'JERC', 'zone': 'Zona Sur', 'department': 'Cauca', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-rsq', 'name': 'Red de Servicios del Quindío', 'acronym': 'RSQ', 'zone': 'Eje Cafetero', 'department': 'Quindío', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-asa', 'name': 'Apostar Risaralda', 'acronym': 'APR', 'zone': 'Eje Cafetero', 'department': 'Risaralda', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-susc', 'name': 'Susuerte Caldas', 'acronym': 'SSC', 'zone': 'Eje Cafetero', 'department': 'Caldas', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-gac', 'name': 'Gelsa Bogotá y Cundinamarca', 'acronym': 'GEL', 'zone': 'Zona Centro', 'department': 'Cundinamarca', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-apb', 'name': 'Apuestas Boyacá', 'acronym': 'APB', 'zone': 'Zona Oriente', 'department': 'Boyacá', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-aphu', 'name': 'Apuestas del Huila', 'acronym': 'APH', 'zone': 'Zona Sur', 'department': 'Huila', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-supc', 'name': 'Supergiros Cesar', 'acronym': 'SGC', 'zone': 'Zona Norte', 'department': 'Cesar', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-supm', 'name': 'Supergiros Magdalena', 'acronym': 'SGM', 'zone': 'Zona Norte', 'department': 'Magdalena', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-supb', 'name': 'Supergiros Bolívar', 'acronym': 'SGB', 'zone': 'Zona Norte', 'department': 'Bolívar', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-sups', 'name': 'Supergiros Sucre', 'acronym': 'SGS', 'zone': 'Zona Norte', 'department': 'Sucre', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-supg', 'name': 'Supergiros Guajira', 'acronym': 'SGG', 'zone': 'Zona Caribe', 'department': 'La Guajira', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-supa', 'name': 'Supergiros Atlántico', 'acronym': 'SGA', 'zone': 'Zona Caribe', 'department': 'Atlántico', 'isActive': True, 'auditorsCount': 0 },
    { 'id': 'comp-supch', 'name': 'Supergiros Chocó', 'acronym': 'SGCH', 'zone': 'Zona Pacífico', 'department': 'Chocó', 'isActive': True, 'auditorsCount': 0 }
]

requests = [
    {
        'id': 'req-001',
        'companyId': 'comp-ssn',
        'companyName': 'Superservicios de Nariño',
        'auditorName': 'Laura Marcela Benavides Vallejo',
        'type': 'create',
        'status': 'pending',
        'reason': 'Apertura de plaza para auditoría preventiva de sucursales Ipiales y Túquerres.',
        'submittedBy': 'Jose Maria Jesus Pantoja',
        'submittedRole': 'Director de Zona SSN',
        'submittedAt': '2026-10-29T14:30:00Z',
        'proposedData': {
            'fullName': 'Laura Marcela Benavides Vallejo',
            'documentNumber': '1085293844',
            'jobTitle': 'Analista Junior de Auditoría',
            'corporateEmail': 'laura.benavides@supergirosnarino.co',
            'corporatePhone': '3174928374',
            'profession': 'Contador Público',
            'educationLevel': 'Profesional',
            'baseSalary': 2671600,
            'hireDate': '2026-11-01'
        }
    },
    {
        'id': 'req-002',
        'companyId': 'comp-ssn',
        'companyName': 'Superservicios de Nariño',
        'auditorId': 'aud-009',
        'auditorName': 'Adriana Katherine Narvaez Castro',
        'type': 'update',
        'status': 'pending',
        'reason': 'Finalización exitosa de posgrado. Actualización de nivel académico a Especialista en Alta Gerencia.',
        'submittedBy': 'Jose Maria Jesus Pantoja',
        'submittedRole': 'Director de Zona SSN',
        'submittedAt': '2026-10-30T09:15:00Z',
        'proposedData': {
            'educationLevel': 'Especialista',
            'additionalEducation': 'Especialización en Alta Gerencia (Graduada)'
        }
    }
]

ts_content = f'''import {{ Auditor, Company, ChangeRequest }} from '@/types/auditor';

export const initialCompanies: Company[] = {json.dumps(companies, indent=2, ensure_ascii=False)};

export const initialAuditors: Auditor[] = {json.dumps(auditors, indent=2, ensure_ascii=False)};

export const initialRequests: ChangeRequest[] = {json.dumps(requests, indent=2, ensure_ascii=False)};
'''

with open(r'c:\Users\Sebastián\Documents\Proyecto_Directorio_AUD\03_Web_DirectorioAUD\src\data\mock-auditors.ts', 'w', encoding='utf-8') as f:
    f.write(ts_content)

print('Generated mock-auditors.ts successfully')


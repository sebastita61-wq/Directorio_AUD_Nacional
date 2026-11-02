import openpyxl, json

wb = openpyxl.load_workbook(r'C:\Users\Sebastián\Documents\Proyecto_Directorio_AUD\01_Requerimientos\Ejemplo datos.xlsx', data_only=True)
ws = wb.active

# 1. Crear las 20 empresas (Empresa 1 - Superservicios de Nariño, y de Empresa 2 a 20 genéricas)
companies = [
    {
        'id': 'comp-01',
        'name': 'Superservicios de Nariño (Empresa 1)',
        'acronym': 'SSN',
        'zone': 'Zona 1',
        'department': 'Nariño',
        'isActive': True,
        'auditorsCount': 10
    }
]

for i in range(2, 21):
    companies.append({
        'id': f'comp-{i:02d}',
        'name': f'Empresa {i}',
        'acronym': f'EMP-{i:02d}',
        'zone': f'Zona {i}',
        'department': f'Zona Regional {i}',
        'isActive': True,
        'auditorsCount': 0
    })

# 2. Auditores del Excel (Empresa 1)
auditors = []
for r in range(2, ws.max_row + 1):
    idx = r - 1
    cc = str(ws.cell(r, 3).value or '').strip()
    nombre = str(ws.cell(r, 4).value or '').strip()
    cargo = str(ws.cell(r, 5).value or '').strip()
    email_corp = str(ws.cell(r, 6).value or '').strip()
    email_pers = str(ws.cell(r, 7).value or '').strip()
    if email_pers.lower() in ['', 'null', 'none']: email_pers = None
    tel_corp = str(ws.cell(r, 8).value or '').strip()
    tel_pers = str(ws.cell(r, 9).value or '').strip()
    profesion = str(ws.cell(r, 10).value or '').strip()
    formacion_adic = str(ws.cell(r, 11).value or '').strip()
    if formacion_adic.lower() == 'no': formacion_adic = None
    nivel = str(ws.cell(r, 12).value or '').strip().capitalize()
    if nivel.lower() == 'profesional': nivel = 'Profesional'
    elif nivel.lower() == 'especialista': nivel = 'Especialista'

    def parse_d(v):
        if not v: return None
        if hasattr(v, 'strftime'): return v.strftime('%Y-%m-%d')
        return str(v)[:10]

    f_nac = parse_d(ws.cell(r, 13).value)
    f_ing = parse_d(ws.cell(r, 14).value)
    f_vac = parse_d(ws.cell(r, 15).value)
    dia_cumple = int(ws.cell(r, 16).value or 0)
    mes_cumple = str(ws.cell(r, 17).value or '').strip()
    escala = str(ws.cell(r, 18).value or '').strip() or None
    sal_base = float(ws.cell(r, 19).value or 0)
    rodamiento = float(ws.cell(r, 20).value or 0)
    aux_viv = float(ws.cell(r, 21).value or 0)
    bono = float(ws.cell(r, 22).value or 0)
    total = float(ws.cell(r, 23).value or (sal_base + rodamiento + aux_viv + bono))

    auditors.append({
        'id': f'aud-{idx:03d}',
        'companyId': 'comp-01',
        'companyName': 'Superservicios de Nariño (Empresa 1)',
        'companyAcronym': 'SSN',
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

requests = [
    {
        'id': 'req-001',
        'companyId': 'comp-01',
        'companyName': 'Superservicios de Nariño (Empresa 1)',
        'auditorName': 'Laura Marcela Benavides Vallejo',
        'type': 'create',
        'status': 'pending',
        'reason': 'Apertura de plaza para auditoría preventiva de sucursales.',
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
        'companyId': 'comp-01',
        'companyName': 'Superservicios de Nariño (Empresa 1)',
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

print('Updated mock-auditors.ts with generic companies successfully.')


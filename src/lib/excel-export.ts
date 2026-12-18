import * as XLSX from 'xlsx';
import { Auditor } from '@/types/auditor';
import { calculateTenure, formatDate } from './utils';

export function exportAuditorsToExcel(
  auditors: Auditor[],
  canViewSalary: boolean,
  companyName: string = 'Red Nacional'
): void {
  // Construir las filas con las columnas permitidas según el rol
  const rows = auditors.map((auditor, index) => {
    const baseRow: Record<string, string | number> = {
      'No.': index + 1,
      'Empresa': auditor.companyName,
      'Sigla': auditor.companyAcronym,
      'Documento': canViewSalary ? auditor.documentNumber : `***${auditor.documentNumber.slice(-4)}`,
      'Nombre Completo': auditor.fullName,
      'Cargo': auditor.jobTitle,
      'Correo Corporativo': auditor.corporateEmail,
      'Teléfono Corporativo': auditor.corporatePhone || 'No asignado',
      'Profesión': auditor.profession,
      'Nivel Académico': auditor.educationLevel,
      'Formación Adicional / Posgrado': auditor.additionalEducation || 'Ninguna',
      'Fecha de Ingreso': formatDate(auditor.hireDate),
      'Antigüedad': calculateTenure(auditor.hireDate),
      'Fecha Próximas Vacaciones': formatDate(auditor.vacationDate),
      'Estado': auditor.status === 'active' ? 'Activo' : 'Inactivo',
    };

    // Agregar columnas salariales SOLO si el usuario está autorizado
    if (canViewSalary) {
      baseRow['Escala Salarial'] = auditor.salaryScale || 'Sin escala';
      baseRow['Salario Básico'] = auditor.baseSalary;
      baseRow['Rodamiento'] = auditor.transportationAllowance;
      baseRow['Auxilio Vivienda'] = auditor.housingAllowance;
      baseRow['Bonificación'] = auditor.bonus;
      baseRow['Total Devengado Mensual'] = auditor.totalSalary;
    }

    return baseRow;
  });

  // Crear hoja de cálculo
  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Ajustar anchos de columnas automáticamente
  const columnWidths = [
    { wch: 5 },  // No
    { wch: 28 }, // Empresa
    { wch: 8 },  // Sigla
    { wch: 16 }, // Documento
    { wch: 34 }, // Nombre
    { wch: 18 }, // Cargo
    { wch: 34 }, // Correo
    { wch: 18 }, // Teléfono
    { wch: 28 }, // Profesión
    { wch: 16 }, // Nivel
    { wch: 38 }, // Posgrado
    { wch: 16 }, // Fecha Ingreso
    { wch: 14 }, // Antigüedad
    { wch: 20 }, // Vacaciones
    { wch: 10 }, // Estado
  ];

  if (canViewSalary) {
    columnWidths.push(
      { wch: 14 }, // Escala
      { wch: 16 }, // Salario Básico
      { wch: 14 }, // Rodamiento
      { wch: 16 }, // Auxilio Vivienda
      { wch: 14 }, // Bonificación
      { wch: 20 }  // Total Devengado
    );
  }

  worksheet['!cols'] = columnWidths;

  // Crear libro de trabajo
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Auditores');

  // Generar nombre de archivo limpio con fecha
  const dateStr = new Date().toISOString().split('T')[0];
  const safeCompanyName = companyName.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 20);
  const fileName = `Auden_Directorio_Auditores_${safeCompanyName}_${dateStr}.xlsx`;

  // Descargar archivo en el navegador
  XLSX.writeFile(workbook, fileName);
}


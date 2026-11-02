import jsPDF from 'jspdf';
import { Auditor } from '@/types/auditor';
import { formatCurrency, formatDate, calculateTenure } from './utils';

export function generateAuditorCV(auditor: Auditor, canViewSalary: boolean = false): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const primaryColor = [23, 54, 93]; // #17365D - Azul institucional
  const secondaryColor = [36, 91, 143]; // #245B8F
  const lightBg = [246, 248, 251]; // #F6F8FB
  const darkText = [31, 41, 55]; // #1F2937
  const mutedText = [100, 116, 139]; // #64748B
  const accentBorder = [226, 232, 240]; // #E2E8F0

  // 1. Encabezado Corporativo
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 36, 'F');

  // Acento inferior del encabezado
  doc.setFillColor(56, 189, 248); // Cyan acento
  doc.rect(0, 36, 210, 2, 'F');

  // Título Institucional
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('DIRECTORIO DE AUDITORÍA Y CONTROL', 15, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.text('Ficha Oficial de Colaborador • ' + auditor.companyName + ' (' + auditor.companyAcronym + ')', 15, 24);
  doc.text('Uso Interno y Confidencial', 15, 30);

  // Fecha de generación en encabezado derecho
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-CO', { year: 'numeric', month: 'long', day: 'numeric' });
  doc.setFontSize(8.5);
  doc.text('Emisión: ' + dateStr, 195, 20, { align: 'right' });
  doc.text('ID Ficha: ' + auditor.id.toUpperCase(), 195, 26, { align: 'right' });

  // 2. Tarjeta Superior de Presentación del Auditor
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.roundedRect(15, 44, 180, 46, 3, 3, 'F');
  doc.setDrawColor(accentBorder[0], accentBorder[1], accentBorder[2]);
  doc.roundedRect(15, 44, 180, 46, 3, 3, 'S');

  // Foto / Avatar placeholder circular
  doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.circle(35, 67, 14, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  const initials = auditor.fullName.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('');
  doc.text(initials, 35, 71.5, { align: 'center' });

  // Datos principales junto al avatar
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(darkText[0], darkText[1], darkText[2]);
  doc.text(auditor.fullName, 55, 55);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text(auditor.jobTitle.toUpperCase() + ' • ' + auditor.profession, 55, 61);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  doc.text('C.C.: ' + auditor.documentNumber + ' • Empresa: ' + auditor.companyName + ' (' + auditor.companyAcronym + ')', 55, 67);
  doc.text('Antigüedad: ' + calculateTenure(auditor.hireDate) + ' (Ingreso: ' + formatDate(auditor.hireDate) + ')', 55, 73);

  // Compensación destacada en la tarjeta principal
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129); // Verde esmeralda
  doc.text('Compensación Total: ' + formatCurrency(auditor.totalSalary) + (auditor.salaryScale ? ' (Escala ' + auditor.salaryScale + ')' : ''), 55, 80);

  // Badge Estado
  doc.setFillColor(16, 185, 129); // Emerald
  doc.roundedRect(165, 50, 22, 6, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('ACTIVO', 176, 54.2, { align: 'center' });

  let yPos = 98;

  const drawSectionHeader = (title: string, y: number) => {
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(15, y, 3, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(title.toUpperCase(), 22, y + 5.5);
    doc.setDrawColor(accentBorder[0], accentBorder[1], accentBorder[2]);
    doc.line(15, y + 9, 195, y + 9);
    return y + 15;
  };

  const drawFieldRow = (label: string, value: string, x: number, y: number, width: number = 85) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
    doc.text(label.toUpperCase(), x, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(darkText[0], darkText[1], darkText[2]);
    const lines = doc.splitTextToSize(value || 'No registrada', width);
    doc.text(lines, x, y + 4.5);
    return y + 11;
  };

  // 3. INFORMACIÓN PROFESIONAL Y ACADÉMICA
  yPos = drawSectionHeader('1. Formación Profesional y Nivel Académico', yPos);
  drawFieldRow('Profesión Base', auditor.profession, 18, yPos);
  drawFieldRow('Nivel Académico', auditor.educationLevel, 108, yPos);
  yPos += 13;

  drawFieldRow('Formación Adicional / Postgrados', auditor.additionalEducation || 'Ninguna registrada actualmente', 18, yPos, 170);
  yPos += 15;

  // 4. DATOS LABORALES Y CORPORATIVOS
  yPos = drawSectionHeader('2. Datos Laborales y de Contacto Institucional', yPos);
  drawFieldRow('Cargo en Organización', auditor.jobTitle, 18, yPos);
  drawFieldRow('Empresa Vinculada', auditor.companyName + ' (' + auditor.companyAcronym + ')', 108, yPos);
  yPos += 12;

  drawFieldRow('Correo Corporativo', auditor.corporateEmail, 18, yPos);
  drawFieldRow('Correo Personal (Jefes/Directores)', auditor.personalEmail || 'No aplica / No registrado', 108, yPos);
  yPos += 12;

  drawFieldRow('Celular Corporativo', auditor.corporatePhone || 'No asignado / Sin línea', 18, yPos);
  drawFieldRow('Celular Personal', auditor.personalPhone || 'No registrado', 108, yPos);
  yPos += 12;

  drawFieldRow('Fecha de Ingreso Oficial', formatDate(auditor.hireDate), 18, yPos);
  drawFieldRow('Próximo Periodo Vacacional', formatDate(auditor.vacationDate), 108, yPos);
  yPos += 12;

  drawFieldRow('Fecha de Nacimiento', auditor.birthDate ? formatDate(auditor.birthDate) : 'No registrada', 18, yPos);
  drawFieldRow('Celebración Cumpleaños', auditor.birthdayDay + ' de ' + auditor.birthdayMonth, 108, yPos);
  yPos += 15;

  // 5. DATOS SALARIALES (RESTRINGIDOS)
  if (canViewSalary) {
    yPos = drawSectionHeader('3. Compensación y Estructura Salarial (Acceso Autorizado)', yPos);
    drawFieldRow('Salario Básico', formatCurrency(auditor.baseSalary), 18, yPos);
    drawFieldRow('Escala Salarial', auditor.salaryScale ? 'Escala ' + auditor.salaryScale : 'Sin escala específica', 108, yPos);
    yPos += 12;

    drawFieldRow('Rodamiento / Transporte', formatCurrency(auditor.transportationAllowance), 18, yPos);
    drawFieldRow('Auxilio de Vivienda', formatCurrency(auditor.housingAllowance), 108, yPos);
    yPos += 12;

    drawFieldRow('Bonificación', formatCurrency(auditor.bonus), 18, yPos);
    drawFieldRow('Compensación Total Mensual', formatCurrency(auditor.totalSalary), 108, yPos);
    yPos += 16;
  } else {
    // Si no está autorizado a ver salarios
    yPos = drawSectionHeader('3. Información Salarial y Compensación', yPos);
    doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
    doc.rect(15, yPos - 2, 180, 12, 'F');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
    doc.text('Nota de seguridad: Los datos salariales están restringidos y no se incluyen en la versión estándar de esta ficha según la Ley 1581 de 2012 y permisos de rol.', 18, yPos + 5);
    yPos += 16;
  }

  // 6. Pie de Página de Seguridad y Auditoría
  doc.setDrawColor(accentBorder[0], accentBorder[1], accentBorder[2]);
  doc.line(15, 275, 195, 275);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(mutedText[0], mutedText[1], mutedText[2]);
  doc.text('Documento oficial generado para fines internos de auditoría. Prohibida su divulgación o reproducción sin autorización.', 15, 280);
  doc.text('Plataforma Web Directorio AUD • Cumplimiento Normativo Habeas Data', 15, 284);
  doc.text('Página 1 de 1', 195, 284, { align: 'right' });

  // Guardar / Descargar PDF
  const cleanName = auditor.fullName.replace(/\s+/g, '_').toLowerCase();
  doc.save(`Ficha_Auditor_${cleanName}.pdf`);
}


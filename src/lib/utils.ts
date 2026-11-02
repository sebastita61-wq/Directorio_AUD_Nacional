import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'No registrada';
  try {
    const parts = dateString.split('T')[0].split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const months = [
        'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
        'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
      ];
      return `${day} ${months[monthIndex]} ${year}`;
    }
    return dateString;
  } catch {
    return dateString;
  }
}

export function calculateAge(birthDate: string, referenceYear: number = 2026): number {
  if (!birthDate) return 0;
  try {
    const birthYear = parseInt(birthDate.slice(0, 4), 10);
    return Math.max(0, referenceYear - birthYear);
  } catch {
    return 0;
  }
}

export function calculateTenure(hireDate: string, referenceYear: number = 2026): string {
  if (!hireDate) return 'Reciente';
  try {
    const hireYear = parseInt(hireDate.slice(0, 4), 10);
    const diff = referenceYear - hireYear;
    if (diff > 0) {
      return `${diff} año${diff > 1 ? 's' : ''}`;
    }
    return '1er año';
  } catch {
    return 'Reciente';
  }
}

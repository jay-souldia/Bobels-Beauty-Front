/**
 * Utilitaires pour la manipulation des dates
 */

/**
 * Vérifie si une date est aujourd'hui
 */
export function isToday(date: Date | string): boolean {
  const inputDate = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();

  return (
    inputDate.getDate() === today.getDate() &&
    inputDate.getMonth() === today.getMonth() &&
    inputDate.getFullYear() === today.getFullYear()
  );
}

/**
 * Vérifie si une date est dans le futur
 */
export function isFutureDate(date: Date | string): boolean {
  const inputDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();

  return inputDate > now;
}

/**
 * Vérifie si une date est dans le passé
 */
export function isPastDate(date: Date | string): boolean {
  const inputDate = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();

  return inputDate < now;
}

/**
 * Formate une plage de dates
 * Ex: formatDateRange(date1, date2) → "12 mars - 15 mars 2026"
 */
export function formatDateRange(start: Date | string, end: Date | string): string {
  const startDate = typeof start === 'string' ? new Date(start) : start;
  const endDate = typeof end === 'string' ? new Date(end) : end;

  const sameMonth = startDate.getMonth() === endDate.getMonth();
  const sameYear = startDate.getFullYear() === endDate.getFullYear();

  const startFormatted = startDate.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: sameMonth && sameYear ? undefined : 'long',
    year: sameYear ? undefined : 'numeric'
  });

  const endFormatted = endDate.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return `${startFormatted} - ${endFormatted}`;
}

/**
 * Ajoute des jours à une date
 */
export function addDays(date: Date | string, days: number): Date {
  const result = typeof date === 'string' ? new Date(date) : new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Ajoute des mois à une date
 */
export function addMonths(date: Date | string, months: number): Date {
  const result = typeof date === 'string' ? new Date(date) : new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * Calcule la différence en jours entre deux dates
 */
export function daysBetween(date1: Date | string, date2: Date | string): number {
  const d1 = typeof date1 === 'string' ? new Date(date1) : date1;
  const d2 = typeof date2 === 'string' ? new Date(date2) : date2;

  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Obtient le début de la journée (00:00:00)
 */
export function startOfDay(date: Date | string): Date {
  const result = typeof date === 'string' ? new Date(date) : new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

/**
 * Obtient la fin de la journée (23:59:59)
 */
export function endOfDay(date: Date | string): Date {
  const result = typeof date === 'string' ? new Date(date) : new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Vérifie si deux dates sont le même jour
 */
export function isSameDay(date1: Date | string, date2: Date | string): boolean {
  const d1 = typeof date1 === 'string' ? new Date(date1) : date1;
  const d2 = typeof date2 === 'string' ? new Date(date2) : date2;

  return (
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear()
  );
}

/**
 * Obtient le nom du jour de la semaine en français
 */
export function getDayName(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('fr-FR', { weekday: 'long' });
}

/**
 * Obtient le nom du mois en français
 */
export function getMonthName(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('fr-FR', { month: 'long' });
}

import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe pour formater les heures
 * Usage: {{ time | timeFormat }}
 * Input: "14:30:00" ou "14:30" → Output: "14:30"
 */
@Pipe({
  name: 'timeFormat',
  standalone: true
})
export class TimeFormatPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '-';

    // Si le format est déjà HH:MM, retourner tel quel
    if (value.length === 5 && value.includes(':')) {
      return value;
    }

    // Si le format est HH:MM:SS, extraire HH:MM
    if (value.length >= 5) {
      return value.substring(0, 5);
    }

    return value;
  }
}

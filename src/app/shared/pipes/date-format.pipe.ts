import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe pour formater les dates selon différents formats
 * Usage: {{ date | dateFormat:'short' }}
 * Formats disponibles: 'short' (12/03/2026), 'long' (12 mars 2026), 'full' (12 mars 2026, 14:30)
 */
@Pipe({
  name: 'dateFormat',
  standalone: true
})
export class DateFormatPipe implements PipeTransform {
  transform(value: string | Date | null | undefined, format: 'short' | 'long' | 'full' = 'short'): string {
    if (!value) return '-';

    const date = typeof value === 'string' ? new Date(value) : value;

    if (isNaN(date.getTime())) return '-';

    switch (format) {
      case 'short':
        return date.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        });

      case 'long':
        return date.toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });

      case 'full':
        return date.toLocaleString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

      default:
        return date.toLocaleDateString('fr-FR');
    }
  }
}

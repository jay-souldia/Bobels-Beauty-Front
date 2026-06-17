import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe pour formater les montants en euros
 * Usage: {{ price | currencyFormat }}
 * Input: 45.5 → Output: "45,50 €"
 * Input: 1000 → Output: "1 000,00 €"
 */
@Pipe({
  name: 'currencyFormat',
  standalone: true
})
export class CurrencyFormatPipe implements PipeTransform {
  transform(value: number | string | null | undefined, showSymbol: boolean = true): string {
    if (value === null || value === undefined) return '-';

    const numValue = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(numValue)) return '-';

    const formatted = numValue.toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    return showSymbol ? `${formatted} €` : formatted;
  }
}

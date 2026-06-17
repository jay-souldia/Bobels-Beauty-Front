import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe pour traduire les statuts en français
 * Usage: {{ status | statusLabel:'appointment' }}
 * Types supportés: 'appointment', 'order', 'review', 'training', 'payment'
 */
@Pipe({
  name: 'statusLabel',
  standalone: true
})
export class StatusLabelPipe implements PipeTransform {
  private readonly statusLabels: Record<string, Record<string, string>> = {
    appointment: {
      'Pending': 'En attente',
      'Confirmed': 'Confirmé',
      'Completed': 'Terminé',
      'Cancelled': 'Annulé',
      'NoShow': 'Absent'
    },
    order: {
      'Pending': 'En attente',
      'Processing': 'En traitement',
      'Shipped': 'Expédiée',
      'Delivered': 'Livrée',
      'Cancelled': 'Annulée'
    },
    payment: {
      'Paid': 'Payé',
      'Pending': 'En attente',
      'Failed': 'Échoué',
      'Refunded': 'Remboursé'
    },
    review: {
      'Pending': 'En attente',
      'Approved': 'Approuvé',
      'Rejected': 'Rejeté'
    },
    training: {
      'Draft': 'Brouillon',
      'Published': 'Publié',
      'Archived': 'Archivé'
    }
  };

  transform(
    value: string | null | undefined,
    type: 'appointment' | 'order' | 'review' | 'training' | 'payment' = 'appointment'
  ): string {
    if (!value) return '-';

    const typeLabels = this.statusLabels[type];
    if (!typeLabels) return value;

    return typeLabels[value] || value;
  }
}

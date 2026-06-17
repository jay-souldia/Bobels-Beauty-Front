import { Component, input, computed } from '@angular/core';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [TagModule],
  templateUrl: './status-badge.component.html'
})
export class StatusBadgeComponent {
  status = input<string>('');
  statusType = input<'appointment' | 'order' | 'review' | 'training'>('appointment');

  private normalized = computed(() => this.status().toLowerCase().replace(/\s+/g, ''));

  label = computed(() => {
    const labels: Record<string, Record<string, string>> = {
      appointment: { pending: 'En attente', confirmed: 'Confirmé', completed: 'Terminé', cancelled: 'Annulé', noshow: 'Absent' },
      order: { pending: 'En attente', processing: 'En cours', shipped: 'Expédié', delivered: 'Livré', cancelled: 'Annulé' },
      review: { pending: 'En attente', approved: 'Approuvé', rejected: 'Rejeté' },
      training: { pending: 'En attente', confirmed: 'Confirmé', cancelled: 'Annulé', completed: 'Terminé' }
    };
    return labels[this.statusType()]?.[this.normalized()] ?? this.status();
  });

  severity = computed((): any => {
    const map: Record<string, string> = {
      confirmed: 'success', completed: 'info', delivered: 'success', approved: 'success',
      processing: 'info', shipped: 'info',
      pending: 'warn', noshow: 'warn',
      cancelled: 'danger', rejected: 'danger'
    };
    return map[this.normalized()] ?? 'secondary';
  });
}

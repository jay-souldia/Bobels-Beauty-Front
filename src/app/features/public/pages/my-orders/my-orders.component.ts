import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { inject } from '@angular/core';

import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DividerModule } from 'primeng/divider';

import { OrderService } from '../../../../core/services/order.service';
import { OrderStatus, OrderPaymentStatus } from '../../../../core/models/order.model';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, TagModule, ProgressSpinnerModule, DividerModule],
  templateUrl: './my-orders.component.html',
  styleUrl: './my-orders.component.scss'
})
export class MyOrdersComponent {
  private orderService = inject(OrderService);

  ordersResource = rxResource({ stream: () => this.orderService.getByCustomer() });

  statusLabel(s: OrderStatus): string {
    const map: Record<string, string> = {
      Pending: 'En attente', Processing: 'En préparation',
      Shipped: 'Expédiée', Delivered: 'Livrée', Cancelled: 'Annulée', Refunded: 'Remboursée'
    };
    return map[s] ?? s;
  }

  statusSeverity(s: OrderStatus): string {
    const map: Record<string, string> = {
      Pending: 'warn', Processing: 'info', Shipped: 'info',
      Delivered: 'success', Cancelled: 'danger', Refunded: 'secondary'
    };
    return map[s] ?? 'secondary';
  }

  paymentLabel(p: OrderPaymentStatus): string {
    const map: Record<string, string> = {
      Pending: 'En attente', Paid: 'Payée', Failed: 'Échouée', Refunded: 'Remboursée'
    };
    return map[p] ?? p;
  }

  paymentSeverity(p: OrderPaymentStatus): string {
    const map: Record<string, string> = { Pending: 'warn', Paid: 'success', Failed: 'danger', Refunded: 'secondary' };
    return map[p] ?? 'secondary';
  }
}

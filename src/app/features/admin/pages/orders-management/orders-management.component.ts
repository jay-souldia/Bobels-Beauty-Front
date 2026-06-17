import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';

import { OrderService } from '../../../../core/services/order.service';
import { Order, OrderStatus, OrderPaymentStatus } from '../../../../core/models/order.model';
import { DataTableComponent, TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';
import { StatsGridComponent, StatCard } from '../../../../shared/components/stats-grid/stats-grid.component';

@Component({
  selector: 'app-orders-management',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    ToastModule,
    ProgressSpinnerModule,
    MessageModule,
    DataTableComponent,
    StatsGridComponent
  ],
  providers: [MessageService],
  templateUrl: './orders-management.component.html',
  styleUrl: './orders-management.component.scss'
})
export class OrdersManagementComponent implements OnInit {
  private orderService = inject(OrderService);
  private messageService = inject(MessageService);

  OrderStatus = OrderStatus;
  OrderPaymentStatus = OrderPaymentStatus;

  ordersResource = rxResource({
    stream: () => this.orderService.getAll()
  });

  stats = computed<StatCard[]>(() => {
    const orders = [...(this.ordersResource.value() || [])].sort((a: Order, b: Order) => {
      return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
    });
    const total = orders.length;
    const pending = orders.filter(o => o.status === OrderStatus.Pending).length;
    const shipped = orders.filter(o => o.status === OrderStatus.Shipped).length;
    const revenue = orders
      .filter(o => o.paymentStatus === OrderPaymentStatus.Paid)
      .reduce((sum: number, order: Order) => sum + order.totalAmount, 0);

    return [
      {
        title: 'Total commandes',
        value: total,
        icon: 'pi pi-shopping-bag'
      },
      {
        title: 'En attente',
        value: pending,
        icon: 'pi pi-clock'
      },
      {
        title: 'Expédiées',
        value: shipped,
        icon: 'pi pi-truck'
      },
      {
        title: "Chiffre d'affaires",
        value: `${revenue.toFixed(2)} €`,
        icon: 'pi pi-euro'
      }
    ];
  });

  tableColumns: TableColumn<Order>[] = [
    {
      label: 'N° Commande',
      key: 'id',
      type: 'custom',
      customRenderer: (row) => `#${row.id.substring(0, 8).toUpperCase()}`
    },
    {
      label: 'Client',
      key: 'customerFirstName',
      type: 'custom',
      customRenderer: (row) => `${row.customerFirstName} ${row.customerLastName}\n${row.customerEmail}`
    },
    {
      label: 'Date',
      key: 'orderDate',
      type: 'date',
      sortable: true
    },
    {
      label: 'Montant',
      key: 'totalAmount',
      type: 'currency',
      sortable: true
    },
    {
      label: 'Statut',
      key: 'status',
      type: 'badge'
    },
    {
      label: 'Paiement',
      key: 'paymentStatus',
      type: 'custom',
      customRenderer: (row) => this.getPaymentLabel(row.paymentStatus)
    }
  ];

  tableActions: TableAction<Order>[] = [
    {
      label: 'Voir détails',
      icon: 'eye',
      handler: (row) => this.viewOrderDetails(row),
      color: 'primary'
    },
    {
      label: 'Traiter',
      icon: 'play',
      handler: (row) => this.updateOrderStatus(row, OrderStatus.Processing),
      condition: (row) => row.status === OrderStatus.Pending
    },
    {
      label: 'Expédier',
      icon: 'truck',
      handler: (row) => this.updateOrderStatus(row, OrderStatus.Shipped),
      condition: (row) => row.status === OrderStatus.Processing
    }
  ];

  ngOnInit(): void { }

  updateOrderStatus(order: Order, newStatus: OrderStatus): void {
    this.orderService.updateStatus(order.id, { status: newStatus }).subscribe({
      next: () => {
        this.ordersResource.reload();
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Statut mis à jour avec succès' });
      },
      error: (error: any) => {
        console.error('Erreur lors de la mise à jour:', error);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la mise à jour du statut' });
      }
    });
  }

  viewOrderDetails(order: Order): void {
    this.messageService.add({ severity: 'info', summary: 'Détails', detail: `Détails de la commande: ${order.id.substring(0, 8)}` });
  }

  handleRowAction(event: { action: string; row: Order }): void {
    console.log('Action:', event.action, 'sur commande:', event.row);
  }

  getPaymentLabel(status: OrderPaymentStatus): string {
    switch (status) {
      case OrderPaymentStatus.Paid: return 'Payé';
      case OrderPaymentStatus.Pending: return 'En attente';
      case OrderPaymentStatus.Failed: return 'Échoué';
      case OrderPaymentStatus.Refunded: return 'Remboursé';
      default: return status;
    }
  }
}

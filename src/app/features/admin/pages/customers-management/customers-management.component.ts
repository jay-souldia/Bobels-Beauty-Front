import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { IftaLabelModule } from 'primeng/iftalabel';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';

import { CustomerService } from '../../../../core/services/customer.service';
import { Customer } from '../../../../core/models/customer.model';
import { StatsGridComponent, StatCard } from '../../../../shared/components/stats-grid/stats-grid.component';
import { DataTableComponent, TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-customers-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    IftaLabelModule,
    ToastModule,
    ProgressSpinnerModule,
    MessageModule,
    StatsGridComponent,
    DataTableComponent
  ],
  providers: [MessageService],
  templateUrl: './customers-management.component.html',
  styleUrl: './customers-management.component.scss'
})
export class CustomersManagementComponent implements OnInit {
  private customerService = inject(CustomerService);
  private messageService = inject(MessageService);

  searchTerm = signal('');

  customersResource = rxResource({
    stream: () => this.customerService.getAll()
  });

  filteredCustomers = computed(() => {
    const raw = [...(this.customersResource.value() || [])].sort((a: Customer, b: Customer) => {
      return new Date(b.registrationDate || '').getTime() - new Date(a.registrationDate || '').getTime();
    });
    const term = this.searchTerm().toLowerCase();

    if (!term) return raw;

    return raw.filter((customer: Customer) => {
      const fullName = this.getCustomerName(customer).toLowerCase();
      const email = customer.email.toLowerCase();
      const phone = customer.phoneNumber?.toLowerCase() || '';

      return fullName.includes(term) ||
        email.includes(term) ||
        phone.includes(term);
    });
  });

  dashboardStats = computed<StatCard[]>(() => {
    const customers = this.customersResource.value() || [];
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const newThisMonth = customers.filter((c: Customer) => {
      const createdDate = new Date(c.registrationDate || '');
      return createdDate >= firstDayOfMonth;
    }).length;

    const activeCustomers = customers.filter(c => c.isActive).length;

    return [
      {
        title: 'Total clients',
        value: customers.length,
        icon: 'pi pi-users'
      },
      {
        title: 'Nouveaux ce mois',
        value: newThisMonth,
        icon: 'pi pi-user-plus',
        trend: newThisMonth > 0 ? { value: newThisMonth, direction: 'up' } : undefined
      },
      {
        title: 'Clients actifs',
        value: activeCustomers,
        icon: 'pi pi-check-circle'
      }
    ];
  });

  tableColumns: TableColumn<Customer>[] = [
    { label: 'Nom', key: 'name', sortable: true, type: 'custom', customRenderer: (row) => this.getCustomerName(row) },
    { label: 'Email', key: 'email', sortable: true },
    { label: 'Téléphone', key: 'phoneNumber' },
    { label: 'Inscrit le', key: 'registrationDate', type: 'date', sortable: true },
    { label: 'Ville', key: 'city' }
  ];

  tableActions: TableAction<Customer>[] = [
    {
      label: 'Voir',
      icon: 'eye',
      handler: (row) => this.viewCustomerDetails(row),
      color: 'primary'
    },
    {
      label: 'Modifier',
      icon: 'pencil',
      handler: (row) => this.editCustomer(row),
      color: 'accent'
    },
    {
      label: 'Contacter',
      icon: 'envelope',
      handler: (row) => this.contactCustomer(row)
    }
  ];

  ngOnInit(): void { }

  onSearch(term: string): void {
    this.searchTerm.set(term);
  }

  getCustomerName(customer: Customer): string {
    return `${customer.firstName} ${customer.lastName}`;
  }

  viewCustomerDetails(customer: Customer): void {
    this.messageService.add({ severity: 'info', summary: 'Détails', detail: `Détails: ${this.getCustomerName(customer)}` });
  }

  editCustomer(customer: Customer): void {
    this.messageService.add({ severity: 'info', summary: 'Modifier', detail: `Modifier: ${this.getCustomerName(customer)}` });
  }

  contactCustomer(customer: Customer): void {
    this.messageService.add({ severity: 'info', summary: 'Contacter', detail: `Contacter: ${customer.email}` });
  }

  handleRowAction(event: { action: string; row: Customer }): void {
    console.log('Action:', event.action, 'sur client:', event.row);
  }
}

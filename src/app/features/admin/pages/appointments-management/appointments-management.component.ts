import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { IftaLabelModule } from 'primeng/iftalabel';
import { MessageModule } from 'primeng/message';

import { AppointmentService } from '../../../../core/services/appointment.service';
import { Appointment, AppointmentStatus } from '../../../../core/models/appointment.model';
import {
  DataTableComponent, TableColumn, TableAction
} from '../../../../shared/components/data-table/data-table.component';
import { StatsGridComponent, StatCard } from '../../../../shared/components/stats-grid/stats-grid.component';

@Component({
  selector: 'app-appointments-management',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    CardModule, ButtonModule, InputTextModule, SelectModule,
    DatePickerModule,
    ToastModule, ProgressSpinnerModule, IftaLabelModule, MessageModule,
    DataTableComponent,
    StatsGridComponent
  ],
  providers: [MessageService],
  templateUrl: './appointments-management.component.html',
  styleUrl: './appointments-management.component.scss'
})
export class AppointmentsManagementComponent implements OnInit {
  readonly router            = inject(Router);
  private appointmentService = inject(AppointmentService);
  private messageService     = inject(MessageService);
  private fb                 = inject(FormBuilder);

  filterForm: FormGroup = this.fb.group({
    startDate:  [null],
    endDate:    [null],
    status:     [null],
    searchTerm: ['']
  });

  filterSignal = toSignal(this.filterForm.valueChanges, { initialValue: this.filterForm.value });

  AppointmentStatus = AppointmentStatus;

  statusOptions = [
    { label: 'Tous',       value: null },
    { label: 'En attente', value: AppointmentStatus.Pending   },
    { label: 'Confirmé',   value: AppointmentStatus.Confirmed },
    { label: 'Terminé',    value: AppointmentStatus.Completed },
    { label: 'Annulé',     value: AppointmentStatus.Cancelled },
    { label: 'Absent',     value: AppointmentStatus.NoShow    }
  ];

  appointmentsResource = rxResource({
    stream: () => this.appointmentService.getAll()
  });

  filteredAppointments = computed(() => {
    const raw = [...(this.appointmentsResource.value() || [])].sort((a: Appointment, b: Appointment) => {
      const dateA = new Date(a.appointmentDate + 'T' + a.startTime);
      const dateB = new Date(b.appointmentDate + 'T' + b.startTime);
      return dateB.getTime() - dateA.getTime();
    });
    const filter = this.filterSignal();

    return raw.filter(apt => {
      if (filter.startDate) {
        const aptDate = new Date(apt.appointmentDate);
        if (aptDate < filter.startDate) return false;
      }
      if (filter.endDate) {
        const aptDate = new Date(apt.appointmentDate);
        if (aptDate > filter.endDate) return false;
      }
      if (filter.status && apt.status !== filter.status) return false;
      if (filter.searchTerm) {
        const term       = filter.searchTerm.toLowerCase();
        const clientName = `${apt.customerFirstName} ${apt.customerLastName}`.toLowerCase();
        const service    = apt.serviceName?.toLowerCase() || '';
        if (!clientName.includes(term) && !service.includes(term)) return false;
      }
      return true;
    });
  });

  stats = computed<StatCard[]>(() => {
    const all       = this.appointmentsResource.value() || [];
    const total     = all.length;
    const pending   = all.filter(a => a.status === AppointmentStatus.Pending).length;
    const confirmed = all.filter(a => a.status === AppointmentStatus.Confirmed).length;
    const completed = all.filter(a => a.status === AppointmentStatus.Completed).length;
    return [
      { title: 'Total',      value: total,     icon: 'pi pi-calendar'    },
      { title: 'En attente', value: pending,   icon: 'pi pi-clock'       },
      { title: 'Confirmés',  value: confirmed, icon: 'pi pi-check-circle' },
      { title: 'Terminés',   value: completed, icon: 'pi pi-check-square' }
    ];
  });

  tableColumns: TableColumn<Appointment>[] = [
    { label: 'Date',    key: 'appointmentDate', type: 'date', sortable: true, minWidth: '9rem' },
    {
      label: 'Heure', key: 'startTime', minWidth: '10rem',
      valueGetter: (row) => `${this.formatTime(row.startTime)} - ${this.formatTime(row.endTime)}`
    },
    {
      label: 'Client', key: 'customerFirstName', minWidth: '12rem',
      valueGetter: (row) => `${row.customerFirstName || ''} ${row.customerLastName || ''}`.trim()
    },
    { label: 'Service', key: 'serviceName', minWidth: '12rem' },
    { label: 'Statut',  key: 'status',      type: 'badge',  minWidth: '10rem' }
  ];

  tableActions: TableAction<Appointment>[] = [
    {
      label: 'Confirmer', icon: 'check', severity: 'success',
      condition: (row) => row.status === AppointmentStatus.Pending,
      handler:   (row) => this.confirmAppointment(row)
    },
    {
      label: 'Terminer', icon: 'check-square', severity: 'info',
      condition: (row) => row.status === AppointmentStatus.Confirmed,
      handler:   (row) => this.completeAppointment(row)
    },
    {
      label: 'Annuler', icon: 'times', severity: 'danger',
      condition: (row) => row.status === AppointmentStatus.Pending || row.status === AppointmentStatus.Confirmed,
      confirmMessage: 'Êtes-vous sûr de vouloir annuler ce rendez-vous ?',
      handler: (row) => this.cancelAppointment(row)
    },
    {
      label: 'Marquer absent', icon: 'user-minus', severity: 'warn',
      condition: (row) => row.status === AppointmentStatus.Confirmed,
      confirmMessage: 'Marquer ce rendez-vous comme "Absent" ?',
      handler: (row) => this.markAsNoShow(row)
    }
  ];

  ngOnInit(): void {}

  private handleSuccess(): void {
    this.appointmentsResource.reload();
    this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Statut mis à jour' });
  }

  private handleError(error: any): void {
    console.error('Erreur lors de la mise à jour du statut:', error);
    this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la mise à jour' });
  }

  confirmAppointment(appointment: Appointment): void {
    this.appointmentService.confirm(appointment.id).subscribe({
      next: () => this.handleSuccess(),
      error: (err: any) => this.handleError(err)
    });
  }

  completeAppointment(appointment: Appointment): void {
    this.appointmentService.complete(appointment.id).subscribe({
      next: () => this.handleSuccess(),
      error: (err: any) => this.handleError(err)
    });
  }

  cancelAppointment(appointment: Appointment): void {
    this.appointmentService.cancelAdmin(appointment.id).subscribe({
      next: () => this.handleSuccess(),
      error: (err: any) => this.handleError(err)
    });
  }

  markAsNoShow(appointment: Appointment): void {
    this.appointmentService.markAsNoShow(appointment.id).subscribe({
      next: () => this.handleSuccess(),
      error: (err: any) => this.handleError(err)
    });
  }

  resetFilters(): void { this.filterForm.reset(); }

  formatTime(timeString: string): string {
    return timeString ? timeString.substring(0, 5) : '';
  }
}

import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';

import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';

import { AppointmentService } from '../../../../core/services/appointment.service';
import { Appointment } from '../../../../core/models/appointment.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { StatsGridComponent, StatCard } from '../../../../shared/components/stats-grid/stats-grid.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    TableModule,
    ButtonModule,
    TooltipModule,
    ProgressSpinnerModule,
    MessageModule,
    StatusBadgeComponent,
    StatsGridComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private appointmentService = inject(AppointmentService);
  private router = inject(Router);

  dashboardStats: StatCard[] = [];

  // Use rxResource to load recent appointments
  appointmentsResource = rxResource({
    stream: () => this.appointmentService.getAll()
  });

  recentAppointments = computed(() => {
    return [...(this.appointmentsResource.value() || [])]
      .sort((a: Appointment, b: Appointment) => {
        const dateA = new Date(a.appointmentDate + 'T' + a.startTime);
        const dateB = new Date(b.appointmentDate + 'T' + b.startTime);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 10);
  });

  ngOnInit(): void {
    this.initStats();
  }

  initStats(): void {
    // Mock data pour les statistiques
    const mockStats = {
      todayAppointments: 12,
      weekAppointments: 45,
      monthlyRevenue: 3500,
      newCustomers: 8
    };

    this.dashboardStats = [
      {
        title: "Aujourd'hui",
        value: mockStats.todayAppointments,
        icon: 'pi pi-calendar'
      },
      {
        title: 'Cette semaine',
        value: mockStats.weekAppointments,
        icon: 'pi pi-calendar-plus'
      },
      {
        title: 'CA du mois',
        value: `${mockStats.monthlyRevenue}€`,
        icon: 'pi pi-euro',
        trend: { value: 12, direction: 'up' }
      },
      {
        title: 'Nouveaux clients',
        value: mockStats.newCustomers,
        icon: 'pi pi-user-plus'
      }
    ];
  }

  confirmAppointment(appointment: Appointment): void {
    this.appointmentService.confirm(appointment.id).subscribe({
      next: () => {
        this.appointmentsResource.reload();
      },
      error: (error: any) => {
        console.error('Erreur lors de la confirmation:', error);
      }
    });
  }

  cancelAppointment(appointment: Appointment): void {
    this.appointmentService.cancelAdmin(appointment.id).subscribe({
      next: () => {
        this.appointmentsResource.reload();
      },
      error: (error: any) => {
        console.error("Erreur lors de l'annulation: ", error);
      }
    });
  }

  viewAppointmentDetails(appointment: Appointment): void {
    this.router.navigate(['/admin/rendez-vous', appointment.id]);
  }

  navigateToAppointments(): void {
    this.router.navigate(['/admin/rendez-vous']);
  }

  navigateToServices(): void {
    this.router.navigate(['/admin/prestations']);
  }

  navigateToProducts(): void {
    this.router.navigate(['/admin/produits']);
  }

  navigateToGiftCards(): void {
    this.router.navigate(['/admin/cartes-cadeaux']);
  }

  navigateToFormations(): void {
    this.router.navigate(['/admin/formations']);
  }

  navigateToCategories(): void {
    this.router.navigate(['/admin/categories']);
  }

  navigateToEmployees(): void {
    this.router.navigate(['/admin/employes']);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatTime(timeString: string): string {
    return timeString.substring(0, 5);
  }

  getClientName(appointment: Appointment): string {
    return `${appointment.customerFirstName || ''} ${appointment.customerLastName || ''}`.trim();
  }
}

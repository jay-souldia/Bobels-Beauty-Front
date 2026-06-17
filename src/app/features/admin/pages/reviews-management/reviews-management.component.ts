import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { IftaLabelModule } from 'primeng/iftalabel';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';

import { ReviewService } from '../../../../core/services/review.service';
import { Review, ReviewStatus } from '../../../../core/models/review.model';
import { StatsGridComponent, StatCard } from '../../../../shared/components/stats-grid/stats-grid.component';
import { DataTableComponent, TableColumn, TableAction } from '../../../../shared/components/data-table/data-table.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reviews-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    SelectModule,
    IftaLabelModule,
    ToastModule,
    ProgressSpinnerModule,
    MessageModule,
    StatsGridComponent,
    DataTableComponent
  ],
  providers: [MessageService],
  templateUrl: './reviews-management.component.html',
  styleUrl: './reviews-management.component.scss'
})
export class ReviewsManagementComponent implements OnInit {
  private reviewService = inject(ReviewService);
  private messageService = inject(MessageService);

  ReviewStatus = ReviewStatus;

  selectedStatusFilter = signal<string>('');

  statusOptions = [
    { label: 'Tous', value: '' },
    { label: 'En attente', value: ReviewStatus.Pending },
    { label: 'Approuvés', value: ReviewStatus.Approved },
    { label: 'Rejetés', value: ReviewStatus.Rejected }
  ];

  reviewsResource = rxResource({
    stream: () => this.reviewService.getAll()
  });

  filteredReviews = computed(() => {
    const raw = [...(this.reviewsResource.value() || [])].sort((a: Review, b: Review) => {
      return new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime();
    });
    const filter = this.selectedStatusFilter();
    if (filter === '') {
      return raw;
    }
    return raw.filter((r: Review) => r.status === filter);
  });

  dashboardStats = computed<StatCard[]>(() => {
    const reviews = this.reviewsResource.value() || [];
    const total = reviews.length;
    const pending = reviews.filter(r => r.status === ReviewStatus.Pending).length;
    const approved = reviews.filter(r => r.status === ReviewStatus.Approved).length;

    let avgRating = 0;
    if (total > 0) {
      const sum = reviews.reduce((acc: number, r: Review) => acc + r.rating, 0);
      avgRating = sum / total;
    }

    return [
      {
        title: 'Total avis',
        value: total,
        icon: 'pi pi-comment'
      },
      {
        title: 'En attente',
        value: pending,
        icon: 'pi pi-clock',
        trend: pending > 0 ? { value: pending, direction: 'up' } : undefined
      },
      {
        title: 'Approuvés',
        value: approved,
        icon: 'pi pi-check-circle'
      },
      {
        title: 'Note moyenne',
        value: avgRating > 0 ? `${avgRating.toFixed(1)} / 5` : '0 / 5',
        icon: 'pi pi-star'
      }
    ];
  });

  tableColumns: TableColumn<Review>[] = [
    {
      label: 'Client',
      key: 'customerFirstName',
      sortable: true,
      type: 'custom',
      customRenderer: (row) => `${row.customerFirstName} ${row.customerLastName}`
    },
    { label: 'Type', key: 'entityType' },
    {
      label: 'Note',
      key: 'rating',
      sortable: true,
      type: 'custom',
      customRenderer: (row) => this.getRatingStars(row.rating)
    },
    { label: 'Commentaire', key: 'comment' },
    { label: 'Date', key: 'createdAt', type: 'date', sortable: true },
    { label: 'Statut', key: 'status', type: 'badge' }
  ];

  tableActions: TableAction<Review>[] = [
    {
      label: 'Approuver',
      icon: 'check',
      handler: (row) => this.approveReview(row),
      condition: (row) => row.status === ReviewStatus.Pending,
      color: 'primary'
    },
    {
      label: 'Rejeter',
      icon: 'times',
      handler: (row) => this.rejectReview(row),
      condition: (row) => row.status === ReviewStatus.Pending,
      color: 'warn'
    },
    {
      label: 'Supprimer',
      icon: 'trash',
      handler: (row) => this.deleteReview(row),
      color: 'warn'
    }
  ];

  ngOnInit(): void { }

  filterByStatus(status: string): void {
    this.selectedStatusFilter.set(status);
  }

  approveReview(review: Review): void {
    this.reviewService.approve(review.id).subscribe({
      next: () => {
        this.reviewsResource.reload();
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Avis approuvé avec succès' });
      },
      error: (error: any) => {
        console.error("Erreur lors de l'approbation: ", error);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: "Erreur lors de l'approbation de l'avis" });
      }
    });
  }

  rejectReview(review: Review): void {
    if (confirm('Êtes-vous sûr de vouloir rejeter cet avis ?')) {
      this.reviewService.reject(review.id).subscribe({
        next: () => {
          this.reviewsResource.reload();
          this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Avis rejeté' });
        },
        error: (error: any) => {
          console.error('Erreur lors du rejet:', error);
          this.messageService.add({
            severity: 'error', summary: 'Erreur', detail: "Erreur lors du rejet de l'avis"
          });
        }
      });
    }
  }

  deleteReview(review: Review): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) {
      this.reviewService.delete(review.id).subscribe({
        next: () => {
          this.reviewsResource.reload();
          this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Avis supprimé avec succès' });
        },
        error: (error: any) => {
          console.error('Erreur lors de la suppression:', error);
          this.messageService.add({
            severity: 'error', summary: 'Erreur', detail: "Erreur lors de la suppression de l'avis"
          });
        }
      });
    }
  }

  getRatingStars(rating: number): string {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  handleRowAction(event: { action: string; row: Review }): void {
    console.log('Action:', event.action, 'sur avis:', event.row);
  }
}

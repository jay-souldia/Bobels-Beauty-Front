import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { map } from 'rxjs/operators';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';

import { ServiceService } from '../../../../core/services/service.service';
import { ReviewService } from '../../../../core/services/review.service';
import { ImageUrlPipe } from '../../../../shared/pipes/image-url.pipe';

@Component({
  selector: 'app-service-detail',
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ButtonModule,
    ProgressSpinnerModule,
    DividerModule,
    TagModule,
    ImageUrlPipe
  ],
  templateUrl: './service-detail.component.html',
  styleUrl: './service-detail.component.scss'
})
export class ServiceDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private serviceService = inject(ServiceService);
  private reviewService = inject(ReviewService);

  serviceId = signal<string | null>(null);

  // Resource for fetching the service details
  serviceResource = rxResource({
    params: () => this.serviceId(),
    stream: ({ params }) => {
      if (!params) return of(null);
      return this.serviceService.getById(params);
    }
  });

  // Resource for fetching reviews
  reviewsResource = rxResource({
    params: () => this.serviceId(),
    stream: ({ params }) => {
      if (!params) return of([]);
      return this.reviewService.getByEntity('service', params).pipe(
        map(reviews => (reviews || []).filter(r => r.isApproved))
      );
    }
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.serviceId.set(id);
  }

  retryLoad(): void {
    this.serviceResource.reload();
    this.reviewsResource.reload();
  }

  goBack(): void {
    this.router.navigate(['/prestations']);
  }

  bookService(): void {
    const service = this.serviceResource.value();
    if (service) {
      this.router.navigate(['/reserver', service.id]);
    }
  }

  getRatingArray(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i < rating ? 1 : 0);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
}

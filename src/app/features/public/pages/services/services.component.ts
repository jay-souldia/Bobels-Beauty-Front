import { Component, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';

import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DialogModule } from 'primeng/dialog';

import { ServiceService } from '../../../../core/services/service.service';
import { ServiceCategoryService } from '../../../../core/services/service-category.service';
import { Service } from '../../../../core/models/service.model';
import { ImageUrlPipe } from '../../../../shared/pipes/image-url.pipe';

@Component({
  selector: 'app-services',
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    ButtonModule,
    SelectModule,
    ProgressSpinnerModule,
    DialogModule,
    ImageUrlPipe
  ],
  templateUrl: './services.component.html',
  styleUrl: './services.component.scss'
})
export class ServicesComponent {
  private serviceService = inject(ServiceService);
  private categoryService = inject(ServiceCategoryService);
  private route = inject(ActivatedRoute);
  private queryParams = toSignal(this.route.queryParams);

  // Use rxResource for fetching categories
  categoriesResource = rxResource({
    stream: () => this.categoryService.getAll()
  });

  // Use rxResource for fetching services
  servicesResource = rxResource({
    stream: () => this.serviceService.getAll()
  });

  // Signal for the selected category ID
  selectedCategoryId = signal<string | null>(null);

  constructor() {
    effect(() => {
      const categories = this.activeCategories();
      const params = this.queryParams();

      if (categories.length > 0 && params && params['categoryName']) {
        const queryName = params['categoryName'].toLowerCase();
        const found = categories.find(c => c.name.toLowerCase().includes(queryName));
        if (found) {
          this.selectedCategoryId.set(found.id);
        }
      }
    }, { allowSignalWrites: true });
  }

  // Computed signal for the categories to show in the dropdown
  activeCategories = computed(() => {
    return this.categoriesResource.value()?.filter(c => c.isActive) || [];
  });

  // Computed signal to filter active services, and then by selected category
  filteredServices = computed(() => {
    const services = this.servicesResource.value()?.filter(s => s.isActive) || [];
    const categoryId = this.selectedCategoryId();

    if (!categoryId) {
      return services;
    }
    return services.filter(s => s.serviceCategoryId === categoryId);
  });

  // For the dropdown options, including the "Toutes les catégories" option
  categoryOptions = computed(() => {
    return [
      { id: null, name: 'Toutes les catégories' },
      ...this.activeCategories()
    ];
  });

  // Loading and error states are derived from the resources
  isLoading = computed(() => this.servicesResource.isLoading() || this.categoriesResource.isLoading());
  hasError = computed(() => this.servicesResource.error() !== undefined || this.categoriesResource.error() !== undefined);

  retryLoad(): void {
    if (this.servicesResource.error()) this.servicesResource.reload();
    if (this.categoriesResource.error()) this.categoriesResource.reload();
  }

  clearFilter(): void {
    this.selectedCategoryId.set(null);
  }

  // ── Cards dépliables (bouton « Voir + ») ──────────────────
  expandedServices = signal<Set<string>>(new Set());

  isExpanded(serviceId: string): boolean {
    return this.expandedServices().has(serviceId);
  }

  toggleExpand(serviceId: string): void {
    this.expandedServices.update(set => {
      const next = new Set(set);
      next.has(serviceId) ? next.delete(serviceId) : next.add(serviceId);
      return next;
    });
  }

  // ── Dialog : détail d'une prestation (icône œil) ──────────
  dialogVisible    = signal(false);
  selectedService  = signal<Service | null>(null);
  selectedImages   = signal<string[]>([]);
  activeImageIndex = signal(0);

  /** Image actuellement affichée en grand dans la Dialog. */
  activeImage = computed(() => this.selectedImages()[this.activeImageIndex()] ?? null);

  openDetail(service: Service): void {
    const images: string[] = [];
    if (service.imageUrl) images.push(service.imageUrl);
    for (const img of service.images ?? []) {
      if (img.imageUrl) images.push(img.imageUrl);
    }
    this.selectedService.set(service);
    this.selectedImages.set(images);
    this.activeImageIndex.set(0);
    this.dialogVisible.set(true);
  }

  selectImage(index: number): void {
    this.activeImageIndex.set(index);
  }

  nextImage(): void {
    const total = this.selectedImages().length;
    if (total > 1) this.activeImageIndex.update(i => (i + 1) % total);
  }

  prevImage(): void {
    const total = this.selectedImages().length;
    if (total > 1) this.activeImageIndex.update(i => (i - 1 + total) % total);
  }
}

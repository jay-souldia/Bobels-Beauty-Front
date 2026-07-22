import { Component, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { IftaLabelModule } from 'primeng/iftalabel';
import { MessageModule } from 'primeng/message';

import { ServiceService } from '../../../../core/services/service.service';
import { ServiceCategoryService } from '../../../../core/services/service-category.service';
import { Service, CreateServiceDto, UpdateServiceDto } from '../../../../core/models/service.model';
import {
  DataTableComponent, TableColumn, TableAction, ToolbarConfig
} from '../../../../shared/components/data-table/data-table.component';
import { ImageUploadComponent } from '../../../../shared/components/image-upload/image-upload.component';
import { ImageUrlPipe } from '../../../../shared/pipes/image-url.pipe';
import { environment, API_CONFIG } from '../../../../core/config/environment.config';

@Component({
  selector: 'app-services-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule, ButtonModule, InputTextModule, SelectModule,
    TextareaModule, InputNumberModule,
    ToastModule, ProgressSpinnerModule, IftaLabelModule, MessageModule,
    DataTableComponent,
    ImageUploadComponent,
    ImageUrlPipe
  ],
  providers: [MessageService],
  templateUrl: './services-management.component.html',
  styleUrl: './services-management.component.scss'
})
export class ServicesManagementComponent implements OnInit {
  readonly router         = inject(Router);
  private serviceService  = inject(ServiceService);
  private categoryService = inject(ServiceCategoryService);
  private messageService  = inject(MessageService);
  private fb              = inject(FormBuilder);
  private http            = inject(HttpClient);

  private readonly adminApiUrl = API_CONFIG.endpoints.admin;
  private readonly MAX_SIZE_MB = 5;
  private readonly ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

  private formCard = viewChild<ElementRef<HTMLElement>>('formCard');

  showForm        = signal(false);
  isEditMode      = signal(false);
  editingServiceId = signal<string | null>(null);
  currentImageUrl  = signal<string | null>(null);

  // Galerie de photos (images additionnelles)
  galleryUrls        = signal<string[]>([]);
  isUploadingGallery = signal(false);
  galleryError       = signal<string | null>(null);

  // Suivi des fichiers pour la suppression physique
  private sessionUploads   = new Set<string>(); // uploadées pendant cette session d'édition
  private pendingDeletions = new Set<string>(); // images existantes retirées, à supprimer à l'enregistrement

  serviceForm: FormGroup;

  statusOptions = [
    { label: 'Actif',   value: true  },
    { label: 'Inactif', value: false }
  ];

  servicesResource = rxResource({
    stream: () => this.serviceService.getAllAdmin()
  });

  categoriesResource = rxResource({
    stream: () => this.categoryService.getActive()
  });

  toolbarConfig: ToolbarConfig = { newLabel: 'Nouvelle Prestation', showExport: true };

  tableColumns: TableColumn<Service>[] = [
    {
      label: 'Image', key: 'imageUrl', type: 'image', minWidth: '6rem',
      src: (row) => row.imageUrl ? `${environment.apiBase}${row.imageUrl}` : null,
      alt: (row) => row.name
    },
    { label: 'Nom',      key: 'name',      sortable: true, minWidth: '14rem' },
    {
      label: 'Catégorie', key: 'serviceCategoryName', minWidth: '12rem',
      valueGetter: (row) => row.serviceCategoryName || this.getCategoryName(row.serviceCategoryId)
    },
    {
      label: 'Durée', key: 'durationMinutes', minWidth: '8rem',
      valueGetter: (row) => `${row.durationMinutes} min`
    },
    { label: 'Prix',  key: 'price', type: 'currency', sortable: true, minWidth: '8rem' },
    {
      label: 'Statut', key: 'isActive', type: 'tag', minWidth: '9rem',
      tagLabel: (row) => row.isActive ? 'Actif'    : 'Inactif',
      severity:  (row) => row.isActive ? 'success'  : 'danger'
    }
  ];

  tableActions: TableAction<Service>[] = [
    {
      label: 'Modifier', icon: 'pencil',
      handler: (row) => this.editService(row)
    },
    {
      label: 'Supprimer', icon: 'trash', severity: 'danger',
      confirmMessage: (row) => `Êtes-vous sûr de vouloir supprimer la prestation "${row.name}" ?`,
      handler: (row) => this.deleteService(row)
    }
  ];

  constructor() {
    this.serviceForm = this.fb.group({
      name:              ['', [Validators.required, Validators.maxLength(200)]],
      description:       [''],
      serviceCategoryId: ['', Validators.required],
      durationMinutes:   [30, [Validators.required, Validators.min(1)]],
      displayOrder:      [0],
      price:             [0,  [Validators.required, Validators.min(0)]],
      isActive:          [true]
    });
  }

  ngOnInit(): void {}

  reload(): void { this.servicesResource.reload(); }

  showCreateForm(): void {
    this.isEditMode.set(false);
    this.editingServiceId.set(null);
    this.currentImageUrl.set(null);
    this.galleryUrls.set([]);
    this.galleryError.set(null);
    this.sessionUploads.clear();
    this.pendingDeletions.clear();
    this.serviceForm.reset({ isActive: true, durationMinutes: 30, price: 0, displayOrder: 0 });
    this.showForm.set(true);
    this.scrollToForm();
  }

  editService(service: Service): void {
    this.isEditMode.set(true);
    this.editingServiceId.set(service.id);
    this.currentImageUrl.set(service.imageUrl ?? null);
    this.galleryUrls.set((service.images ?? []).map(i => i.imageUrl));
    this.galleryError.set(null);
    this.sessionUploads.clear();
    this.pendingDeletions.clear();
    this.serviceForm.patchValue({
      name: service.name, description: service.description,
      serviceCategoryId: service.serviceCategoryId,
      durationMinutes: service.durationMinutes,
      displayOrder: service.displayOrder,
      price: service.price, isActive: service.isActive
    });
    this.showForm.set(true);
    this.scrollToForm();
  }

  /** Fait remonter la vue jusqu'au formulaire une fois qu'il est rendu dans le DOM. */
  private scrollToForm(): void {
    setTimeout(() =>
      this.formCard()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  }

  cancelForm(): void {
    // On abandonne : les images existantes sont conservées (aucune suppression),
    // seule la file d'attente de suppression est vidée.
    this.showForm.set(false);
    this.serviceForm.reset();
    this.isEditMode.set(false);
    this.editingServiceId.set(null);
    this.currentImageUrl.set(null);
    this.galleryUrls.set([]);
    this.galleryError.set(null);
    this.sessionUploads.clear();
    this.pendingDeletions.clear();
  }

  onImageUploaded(url: string): void {
    const previous = this.currentImageUrl();
    if (previous && previous !== url) this.discardImage(previous); // ancienne couverture remplacée
    this.sessionUploads.add(url);
    this.currentImageUrl.set(url);
  }

  onImageRemoved(): void {
    this.discardImage(this.currentImageUrl());
    this.currentImageUrl.set(null);
  }

  // ── Galerie de photos ─────────────────────────────────────
  onGalleryFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // permet de re-sélectionner le même fichier
    if (!file) return;

    this.galleryError.set(null);

    if (!this.ALLOWED_TYPES.includes(file.type)) {
      this.galleryError.set('Format non supporté. Utilisez JPG, PNG, WebP ou GIF.');
      return;
    }
    if (file.size > this.MAX_SIZE_MB * 1024 * 1024) {
      this.galleryError.set(`Image trop lourde. Maximum ${this.MAX_SIZE_MB} Mo.`);
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    this.isUploadingGallery.set(true);

    this.http
      .post<{ url: string }>(`${this.adminApiUrl}/upload/image?folder=services`, formData)
      .subscribe({
        next: (res) => {
          this.isUploadingGallery.set(false);
          this.sessionUploads.add(res.url);
          this.galleryUrls.update(urls => [...urls, res.url]);
        },
        error: (err) => {
          this.isUploadingGallery.set(false);
          this.galleryError.set(err?.error?.message ?? "Erreur lors de l'upload. Veuillez réessayer.");
        }
      });
  }

  removeGalleryImage(url: string): void {
    this.galleryUrls.update(urls => urls.filter(u => u !== url));
    this.discardImage(url);
  }

  /**
   * Gère l'abandon d'une image (couverture ou galerie) :
   * - uploadée cette session → orphelin sûr, suppression immédiate ;
   * - image existante → suppression différée jusqu'à un enregistrement confirmé.
   */
  private discardImage(url: string | null | undefined): void {
    if (!url) return;
    if (this.sessionUploads.has(url)) {
      this.sessionUploads.delete(url);
      this.deleteFile(url);
    } else {
      this.pendingDeletions.add(url);
    }
  }

  /** Supprime physiquement un fichier via l'API d'upload (fire-and-forget). */
  private deleteFile(url: string): void {
    this.http
      .delete(`${this.adminApiUrl}/upload/image`, { params: { url } })
      .subscribe({ error: (err) => console.error('Suppression du fichier échouée :', err) });
  }

  /** Vide la file d'attente : supprime les fichiers des images existantes retirées. */
  private flushPendingDeletions(): void {
    this.pendingDeletions.forEach(url => this.deleteFile(url));
    this.pendingDeletions.clear();
  }

  deleteService(service: Service): void {
    this.serviceService.delete(service.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Prestation supprimée', detail: `"${service.name}" supprimée avec succès.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de supprimer "${service.name}".`, life: 5000 });
      }
    });
  }

  onDeleteSelected(services: Service[]): void {
    forkJoin(services.map(s => this.serviceService.delete(s.id))).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Suppression réussie', detail: `${services.length} prestations supprimées.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la suppression groupée.', life: 5000 });
      }
    });
  }

  saveService(): void {
    if (this.serviceForm.invalid) { this.serviceForm.markAllAsTouched(); return; }

    const f = this.serviceForm.value;

    if (this.isEditMode() && this.editingServiceId()) {
      const dto: UpdateServiceDto = {
        name: f.name, description: f.description,
        serviceCategoryId: f.serviceCategoryId,
        durationMinutes: f.durationMinutes, price: f.price,
        displayOrder: f.displayOrder ?? 0,
        isActive: f.isActive, imageUrl: this.currentImageUrl() ?? undefined,
        galleryImageUrls: this.galleryUrls()
      };
      this.serviceService.update(this.editingServiceId()!, dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Prestation mise à jour', detail: `"${f.name}" mise à jour avec succès.`, life: 4000 }); this.flushPendingDeletions(); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de mettre à jour "${f.name}".`, life: 5000 }); }
      });
    } else {
      const dto: CreateServiceDto = {
        name: f.name, description: f.description,
        serviceCategoryId: f.serviceCategoryId,
        durationMinutes: f.durationMinutes, price: f.price,
        displayOrder: f.displayOrder || 0,
        imageUrl: this.currentImageUrl() ?? undefined,
        galleryImageUrls: this.galleryUrls()
      };
      this.serviceService.create(dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Prestation créée', detail: `"${f.name}" créée avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de créer "${f.name}".`, life: 5000 }); }
      });
    }
  }

  getCategoryName(categoryId: string): string {
    const cats = this.categoriesResource.value() || [];
    return cats.find(c => c.id === categoryId)?.name || 'N/A';
  }
}

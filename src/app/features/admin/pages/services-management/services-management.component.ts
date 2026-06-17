import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { environment } from '../../../../core/config/environment.config';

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
    ImageUploadComponent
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

  showForm        = signal(false);
  isEditMode      = signal(false);
  editingServiceId = signal<string | null>(null);
  currentImageUrl  = signal<string | null>(null);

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
    this.serviceForm.reset({ isActive: true, durationMinutes: 30, price: 0, displayOrder: 0 });
    this.showForm.set(true);
  }

  editService(service: Service): void {
    this.isEditMode.set(true);
    this.editingServiceId.set(service.id);
    this.currentImageUrl.set(service.imageUrl ?? null);
    this.serviceForm.patchValue({
      name: service.name, description: service.description,
      serviceCategoryId: service.serviceCategoryId,
      durationMinutes: service.durationMinutes,
      displayOrder: service.displayOrder,
      price: service.price, isActive: service.isActive
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.serviceForm.reset();
    this.isEditMode.set(false);
    this.editingServiceId.set(null);
    this.currentImageUrl.set(null);
  }

  onImageUploaded(url: string): void { this.currentImageUrl.set(url); }
  onImageRemoved(): void             { this.currentImageUrl.set(null); }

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
        isActive: f.isActive, imageUrl: this.currentImageUrl() ?? undefined
      };
      this.serviceService.update(this.editingServiceId()!, dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Prestation mise à jour', detail: `"${f.name}" mise à jour avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de mettre à jour "${f.name}".`, life: 5000 }); }
      });
    } else {
      const dto: CreateServiceDto = {
        name: f.name, description: f.description,
        serviceCategoryId: f.serviceCategoryId,
        durationMinutes: f.durationMinutes, price: f.price,
        displayOrder: f.displayOrder || 0,
        imageUrl: this.currentImageUrl() ?? undefined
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

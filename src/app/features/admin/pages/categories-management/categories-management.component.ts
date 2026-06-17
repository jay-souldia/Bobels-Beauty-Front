import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { IftaLabelModule } from 'primeng/iftalabel';
import { MessageModule } from 'primeng/message';

import { ServiceCategoryService } from '../../../../core/services/service-category.service';
import { ServiceCategory, CreateServiceCategoryDto } from '../../../../core/models/service-category.model';
import {
  DataTableComponent, TableColumn, TableAction, ToolbarConfig
} from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-categories-management',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    CardModule, ButtonModule, InputTextModule, InputNumberModule,
    TextareaModule, SelectModule,
    ToastModule, ProgressSpinnerModule, IftaLabelModule, MessageModule,
    DataTableComponent
  ],
  providers: [MessageService],
  templateUrl: './categories-management.component.html',
  styleUrl: './categories-management.component.scss'
})
export class CategoriesManagementComponent implements OnInit {
  private categoryService = inject(ServiceCategoryService);
  private messageService  = inject(MessageService);
  private fb              = inject(FormBuilder);

  showForm          = signal(false);
  isEditMode        = signal(false);
  editingCategoryId = signal<string | null>(null);

  categoryForm: FormGroup;

  categoriesResource = rxResource({
    stream: () => this.categoryService.getAll()
  });

  toolbarConfig: ToolbarConfig = { newLabel: 'Nouvelle Catégorie' };

  tableColumns: TableColumn<ServiceCategory>[] = [
    { label: 'Nom',   key: 'name',         sortable: true, minWidth: '14rem' },
    {
      label: 'Description', key: 'description', minWidth: '16rem',
      valueGetter: (row) => row.description || '—'
    },
    {
      label: 'Icône', key: 'iconName', type: 'icon', minWidth: '6rem',
      iconClass: (row) => row.iconName ? `pi ${row.iconName}` : ''
    },
    { label: 'Ordre', key: 'displayOrder', type: 'number', sortable: true, minWidth: '7rem' },
    {
      label: 'Statut', key: 'isActive', type: 'tag', minWidth: '9rem',
      tagLabel: (row) => row.isActive ? 'Active'   : 'Inactive',
      severity:  (row) => row.isActive ? 'success'  : 'danger'
    }
  ];

  tableActions: TableAction<ServiceCategory>[] = [
    {
      label: 'Modifier', icon: 'pencil',
      handler: (row) => this.editCategory(row)
    },
    {
      label: 'Supprimer', icon: 'trash', severity: 'danger',
      confirmMessage: (row) => `Êtes-vous sûr de vouloir supprimer la catégorie "${row.name}" ?`,
      handler: (row) => this.deleteCategory(row)
    }
  ];

  constructor() {
    this.categoryForm = this.fb.group({
      name:         ['', [Validators.required, Validators.maxLength(200)]],
      description:  [''],
      iconName:     [''],
      displayOrder: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {}

  reload(): void { this.categoriesResource.reload(); }

  showCreateForm(): void {
    this.isEditMode.set(false);
    this.editingCategoryId.set(null);
    this.categoryForm.reset({ displayOrder: 0 });
    this.showForm.set(true);
  }

  editCategory(category: ServiceCategory): void {
    this.isEditMode.set(true);
    this.editingCategoryId.set(category.id);
    this.categoryForm.patchValue({
      name: category.name, description: category.description,
      iconName: category.iconName, displayOrder: category.displayOrder
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.categoryForm.reset();
    this.isEditMode.set(false);
    this.editingCategoryId.set(null);
  }

  deleteCategory(category: ServiceCategory): void {
    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Catégorie supprimée', detail: `"${category.name}" supprimée avec succès.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de supprimer "${category.name}". Elle est peut-être utilisée.`, life: 5000 });
      }
    });
  }

  onDeleteSelected(categories: ServiceCategory[]): void {
    forkJoin(categories.map(c => this.categoryService.delete(c.id))).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Suppression réussie', detail: `${categories.length} catégories supprimées.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la suppression groupée.', life: 5000 });
      }
    });
  }

  saveCategory(): void {
    if (this.categoryForm.invalid) { this.categoryForm.markAllAsTouched(); return; }

    const f    = this.categoryForm.value;
    const name = f.name as string;
    const dto: CreateServiceCategoryDto = {
      name, description: f.description || undefined,
      iconName: f.iconName || undefined, displayOrder: f.displayOrder ?? 0
    };

    if (this.isEditMode() && this.editingCategoryId()) {
      this.categoryService.update(this.editingCategoryId()!, dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Catégorie mise à jour', detail: `"${name}" mise à jour avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de mettre à jour "${name}".`, life: 5000 }); }
      });
    } else {
      this.categoryService.create(dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Catégorie créée', detail: `"${name}" créée avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de créer "${name}".`, life: 5000 }); }
      });
    }
  }
}

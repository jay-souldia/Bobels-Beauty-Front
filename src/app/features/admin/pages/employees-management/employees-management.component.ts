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

import { EmployeeService } from '../../../../core/services/employee.service';
import { Employee, CreateEmployeeDto, UpdateEmployeeDto } from '../../../../core/models/employee.model';
import {
  DataTableComponent, TableColumn, TableAction, ToolbarConfig
} from '../../../../shared/components/data-table/data-table.component';
import { ImageUploadComponent } from '../../../../shared/components/image-upload/image-upload.component';
import { environment } from '../../../../core/config/environment.config';

@Component({
  selector: 'app-employees-management',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    CardModule, ButtonModule, InputTextModule, SelectModule,
    TextareaModule, InputNumberModule,
    ToastModule, ProgressSpinnerModule, IftaLabelModule, MessageModule,
    DataTableComponent,
    ImageUploadComponent
  ],
  providers: [MessageService],
  templateUrl: './employees-management.component.html',
  styleUrl: './employees-management.component.scss'
})
export class EmployeesManagementComponent implements OnInit {
  readonly router         = inject(Router);
  private employeeService = inject(EmployeeService);
  private messageService  = inject(MessageService);
  private fb              = inject(FormBuilder);

  showForm          = signal(false);
  isEditMode        = signal(false);
  editingEmployeeId = signal<string | null>(null);
  currentImageUrl   = signal<string | null>(null);

  employeeForm: FormGroup;

  statusOptions = [
    { label: 'Actif',   value: true  },
    { label: 'Inactif', value: false }
  ];

  employeesResource = rxResource({
    stream: () => this.employeeService.getAll()
  });

  toolbarConfig: ToolbarConfig = { newLabel: 'Nouvel Employé' };

  tableColumns: TableColumn<Employee>[] = [
    {
      label: 'Photo', key: 'imageUrl', type: 'avatar', minWidth: '6rem',
      src:      (row) => row.imageUrl ? `${environment.apiBase}${row.imageUrl}` : null,
      alt:      (row) => row.fullName ?? `${row.firstName} ${row.lastName}`,
      initials: (row) => `${row.firstName?.[0] ?? ''}${row.lastName?.[0] ?? ''}`
    },
    { label: 'Prénom', key: 'firstName', sortable: true, minWidth: '10rem' },
    { label: 'Nom',    key: 'lastName',  sortable: true, minWidth: '10rem' },
    { label: 'Poste',  key: 'position',  sortable: true, minWidth: '12rem' },
    {
      label: 'Email', key: 'email', minWidth: '14rem',
      valueGetter: (row) => row.email ?? '—'
    },
    {
      label: 'Téléphone', key: 'phoneNumber', minWidth: '10rem',
      valueGetter: (row) => row.phoneNumber ?? '—'
    },
    {
      label: 'Statut', key: 'isActive', type: 'tag', minWidth: '9rem',
      tagLabel: (row) => row.isActive ? 'Actif'   : 'Inactif',
      severity:  (row) => row.isActive ? 'success'  : 'danger'
    }
  ];

  tableActions: TableAction<Employee>[] = [
    {
      label: 'Modifier', icon: 'pencil',
      handler: (row) => this.editEmployee(row)
    },
    {
      label: 'Supprimer', icon: 'trash', severity: 'danger',
      confirmMessage: (row) => `Êtes-vous sûr de vouloir supprimer "${row.fullName ?? row.firstName + ' ' + row.lastName}" ?`,
      handler: (row) => this.deleteEmployee(row)
    }
  ];

  constructor() {
    this.employeeForm = this.fb.group({
      firstName:   ['', [Validators.required, Validators.maxLength(100)]],
      lastName:    ['', [Validators.required, Validators.maxLength(100)]],
      position:    ['', [Validators.required, Validators.maxLength(150)]],
      email:       ['', [Validators.email, Validators.maxLength(200)]],
      phoneNumber: ['', Validators.maxLength(20)],
      bio:         ['', Validators.maxLength(1000)],
      displayOrder:[0],
      isActive:    [true]
    });
  }

  ngOnInit(): void {}

  reload(): void { this.employeesResource.reload(); }

  showCreateForm(): void {
    this.isEditMode.set(false);
    this.editingEmployeeId.set(null);
    this.currentImageUrl.set(null);
    this.employeeForm.reset({ isActive: true, displayOrder: 0 });
    this.showForm.set(true);
  }

  editEmployee(employee: Employee): void {
    this.isEditMode.set(true);
    this.editingEmployeeId.set(employee.id);
    this.currentImageUrl.set(employee.imageUrl ?? null);
    this.employeeForm.patchValue({
      firstName: employee.firstName, lastName: employee.lastName,
      position: employee.position,
      email: employee.email ?? '', phoneNumber: employee.phoneNumber ?? '',
      bio: employee.bio ?? '', displayOrder: employee.displayOrder,
      isActive: employee.isActive
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.employeeForm.reset();
    this.isEditMode.set(false);
    this.editingEmployeeId.set(null);
    this.currentImageUrl.set(null);
  }

  onImageUploaded(url: string): void { this.currentImageUrl.set(url); }
  onImageRemoved(): void             { this.currentImageUrl.set(null); }

  deleteEmployee(employee: Employee): void {
    const name = employee.fullName ?? `${employee.firstName} ${employee.lastName}`;
    this.employeeService.delete(employee.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Employé supprimé', detail: `"${name}" supprimé avec succès.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        const detail = err?.error?.errors
          ? Object.values(err.error.errors).flat().join(' ')
          : `Impossible de supprimer "${name}".`;
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail, life: 5000 });
      }
    });
  }

  onDeleteSelected(employees: Employee[]): void {
    forkJoin(employees.map(e => this.employeeService.delete(e.id))).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Suppression réussie', detail: `${employees.length} employés supprimés.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la suppression groupée.', life: 5000 });
      }
    });
  }

  saveEmployee(): void {
    if (this.employeeForm.invalid) { this.employeeForm.markAllAsTouched(); return; }

    const f        = this.employeeForm.value;
    const fullName = `${f.firstName} ${f.lastName}`;

    if (this.isEditMode() && this.editingEmployeeId()) {
      const dto: UpdateEmployeeDto = {
        firstName: f.firstName, lastName: f.lastName, position: f.position,
        email: f.email || undefined, phoneNumber: f.phoneNumber || undefined,
        bio: f.bio || undefined, imageUrl: this.currentImageUrl() ?? undefined,
        displayOrder: f.displayOrder ?? 0, isActive: f.isActive
      };
      this.employeeService.update(this.editingEmployeeId()!, dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Employé mis à jour', detail: `"${fullName}" mis à jour avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => {
          const detail = err?.error?.errors ? Object.values(err.error.errors).flat().join(' ') : `Impossible de mettre à jour "${fullName}".`;
          this.messageService.add({ severity: 'error', summary: 'Erreur', detail, life: 5000 });
        }
      });
    } else {
      const dto: CreateEmployeeDto = {
        firstName: f.firstName, lastName: f.lastName, position: f.position,
        email: f.email || undefined, phoneNumber: f.phoneNumber || undefined,
        bio: f.bio || undefined, imageUrl: this.currentImageUrl() ?? undefined,
        displayOrder: f.displayOrder ?? 0
      };
      this.employeeService.create(dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Employé créé', detail: `"${fullName}" ajouté avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => {
          const detail = err?.error?.errors ? Object.values(err.error.errors).flat().join(' ') : `Impossible de créer "${fullName}".`;
          this.messageService.add({ severity: 'error', summary: 'Erreur', detail, life: 5000 });
        }
      });
    }
  }
}

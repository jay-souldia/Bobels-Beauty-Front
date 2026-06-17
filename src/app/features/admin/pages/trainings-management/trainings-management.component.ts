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

import { TrainingService } from '../../../../core/services/training.service';
import { Training, CreateTrainingDto, UpdateTrainingDto, TrainingType } from '../../../../core/models/training.model';
import {
  DataTableComponent, TableColumn, TableAction, ToolbarConfig
} from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-trainings-management',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    CardModule, ButtonModule, InputTextModule, SelectModule,
    TextareaModule, InputNumberModule,
    ToastModule, ProgressSpinnerModule, IftaLabelModule, MessageModule,
    DataTableComponent
  ],
  providers: [MessageService],
  templateUrl: './trainings-management.component.html',
  styleUrl: './trainings-management.component.scss'
})
export class TrainingsManagementComponent implements OnInit {
  readonly router         = inject(Router);
  private trainingService = inject(TrainingService);
  private messageService  = inject(MessageService);
  private fb              = inject(FormBuilder);

  showForm          = signal(false);
  isEditMode        = signal(false);
  editingTrainingId = signal<string | null>(null);

  trainingForm: FormGroup;

  typeOptions = [
    { label: 'Onglerie',              value: 'Onglerie'         },
    { label: 'Rehaussement de cils',  value: 'RehaussementCils' },
    { label: 'Extension de cils',     value: 'ExtensionCils'    }
  ];

  statusOptions = [
    { label: 'Active',   value: true  },
    { label: 'Inactive', value: false }
  ];

  trainingsResource = rxResource({
    stream: () => this.trainingService.getAllAdmin()
  });

  toolbarConfig: ToolbarConfig = { newLabel: 'Nouvelle Formation' };

  tableColumns: TableColumn<Training>[] = [
    { label: 'Nom',  key: 'name',  sortable: true, minWidth: '14rem' },
    {
      label: 'Type', key: 'type', minWidth: '14rem',
      valueGetter: (row) => this.getTypeLabel(row.type)
    },
    {
      label: 'Durée', key: 'durationHours', minWidth: '8rem',
      valueGetter: (row) => row.durationHours ? `${row.durationHours}h` : '—'
    },
    { label: 'Prix', key: 'price', type: 'currency', sortable: true, minWidth: '9rem' },
    {
      label: 'Statut', key: 'isActive', type: 'tag', minWidth: '9rem',
      tagLabel: (row) => row.isActive ? 'Active'   : 'Inactive',
      severity:  (row) => row.isActive ? 'success'  : 'danger'
    }
  ];

  tableActions: TableAction<Training>[] = [
    {
      label: 'Modifier', icon: 'pencil',
      handler: (row) => this.editTraining(row)
    },
    {
      label: 'Supprimer', icon: 'trash', severity: 'danger',
      confirmMessage: (row) => `Êtes-vous sûr de vouloir supprimer la formation "${row.name}" ?`,
      handler: (row) => this.deleteTraining(row)
    }
  ];

  constructor() {
    this.trainingForm = this.fb.group({
      name:          ['', [Validators.required, Validators.maxLength(200)]],
      description:   [''],
      programme:     [''],
      type:          ['Onglerie', Validators.required],
      durationHours: [null],
      price:         [null],
      prerequisites: [''],
      isActive:      [true]
    });
  }

  ngOnInit(): void {}

  reload(): void { this.trainingsResource.reload(); }

  showCreateForm(): void {
    this.isEditMode.set(false);
    this.editingTrainingId.set(null);
    this.trainingForm.reset({ type: 'Onglerie', isActive: true });
    this.showForm.set(true);
  }

  editTraining(training: Training): void {
    this.isEditMode.set(true);
    this.editingTrainingId.set(training.id);
    this.trainingForm.patchValue({
      name: training.name, description: training.description,
      programme: training.programme, type: training.type,
      durationHours: training.durationHours, price: training.price,
      prerequisites: training.prerequisites, isActive: training.isActive
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.trainingForm.reset();
    this.isEditMode.set(false);
    this.editingTrainingId.set(null);
  }

  deleteTraining(training: Training): void {
    this.trainingService.delete(training.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Formation supprimée', detail: `"${training.name}" supprimée avec succès.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de supprimer "${training.name}".`, life: 5000 });
      }
    });
  }

  onDeleteSelected(trainings: Training[]): void {
    forkJoin(trainings.map(t => this.trainingService.delete(t.id))).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Suppression réussie', detail: `${trainings.length} formations supprimées.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la suppression groupée.', life: 5000 });
      }
    });
  }

  saveTraining(): void {
    if (this.trainingForm.invalid) { this.trainingForm.markAllAsTouched(); return; }

    const f = this.trainingForm.value;

    if (this.isEditMode() && this.editingTrainingId()) {
      const dto: UpdateTrainingDto = {
        name: f.name, description: f.description || undefined,
        programme: f.programme || undefined, type: f.type,
        durationHours: f.durationHours || undefined,
        price: f.price || undefined,
        prerequisites: f.prerequisites || undefined, isActive: f.isActive
      };
      this.trainingService.update(this.editingTrainingId()!, dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Formation mise à jour', detail: `"${f.name}" mise à jour avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de mettre à jour "${f.name}".`, life: 5000 }); }
      });
    } else {
      const dto: CreateTrainingDto = {
        name: f.name, description: f.description || undefined,
        programme: f.programme || undefined, type: f.type,
        durationHours: f.durationHours || undefined,
        price: f.price || undefined,
        prerequisites: f.prerequisites || undefined
      };
      this.trainingService.create(dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Formation créée', detail: `"${f.name}" créée avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de créer "${f.name}".`, life: 5000 }); }
      });
    }
  }

  getTypeLabel(type: TrainingType): string {
    return this.typeOptions.find(o => o.value === type)?.label ?? type;
  }
}

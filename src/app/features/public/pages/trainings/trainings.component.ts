import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  nameValidators,
  emailRequiredValidators,
  phoneOptionalValidators,
} from '../../../../shared/utils/validation.utils';
import { rxResource } from '@angular/core/rxjs-interop';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { IftaLabelModule } from 'primeng/iftalabel';
import { FluidModule } from 'primeng/fluid';
import { DividerModule } from 'primeng/divider';

import { TrainingService } from '../../../../core/services/training.service';
import { Training } from '../../../../core/models/training.model';
import { ImageUrlPipe } from '../../../../shared/pipes/image-url.pipe';

@Component({
  selector: 'app-trainings',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    ProgressSpinnerModule,
    DialogModule,
    DividerModule,
    InputTextModule,
    ToastModule,
    IftaLabelModule,
    FluidModule,
    ImageUrlPipe
  ],
  providers: [MessageService],
  templateUrl: './trainings.component.html',
  styleUrl: './trainings.component.scss'
})
export class TrainingsComponent implements OnInit {
  private trainingService = inject(TrainingService);
  private messageService = inject(MessageService);
  private fb = inject(FormBuilder);

  // Use rxResource to load data
  trainingsResource = rxResource({
    stream: () => this.trainingService.getAll(),
  });

  // Computed signal to filter active trainings
  trainings = computed(() => {
    return this.trainingsResource.value()?.filter(t => t.isActive) || [];
  });

  // Dialog state
  dialogVisible = signal(false);
  selectedTraining = signal<Training | null>(null);
  submitting = signal(false);

  registrationForm!: FormGroup;

  ngOnInit(): void {
    this.registrationForm = this.fb.group({
      firstName: ['', nameValidators],
      lastName:  ['', nameValidators],
      email:     ['', emailRequiredValidators],
      phone:     ['', phoneOptionalValidators],
    });
  }

  retryLoad(): void {
    this.trainingsResource.reload();
  }

  openRegistrationDialog(training: Training): void {
    this.selectedTraining.set(training);
    this.registrationForm.reset();
    this.dialogVisible.set(true);
  }

  closeDialog(): void {
    this.dialogVisible.set(false);
    this.registrationForm.reset();
    this.selectedTraining.set(null);
  }

  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      Onglerie: 'Onglerie',
      RehaussementCils: 'Rehaussement de cils',
      ExtensionCils: 'Extension de cils'
    };
    return labels[type] ?? type;
  }

  onSubmitRegistration(): void {
    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    // Simulate API call
    setTimeout(() => {
      this.submitting.set(false);
      this.dialogVisible.set(false);
      this.messageService.add({
        severity: 'success',
        summary: 'Inscription enregistrée',
        detail: 'Nous vous contacterons bientôt pour confirmer les dates.',
      });
    }, 1500);
  }

  formatDuration(hours?: number): string {
    if (!hours) return 'Durée non définie';
    return hours === 1 ? `${hours}h` : `${hours}h`;
  }
}

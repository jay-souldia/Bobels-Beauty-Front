import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { IftaLabelModule } from 'primeng/iftalabel';

import { ContactRequestService } from '../../../../core/services/contact-request.service';
import { CreateContactRequestDto } from '../../../../core/models/contact-request.model';
import {
  nameValidators,
  emailRequiredValidators,
  phoneOptionalValidators,
} from '../../../../shared/utils/validation.utils';

@Component({
  selector: 'app-contact',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    DividerModule,
    ToastModule,
    IftaLabelModule
  ],
  providers: [MessageService],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent implements OnInit {
  private fb = inject(FormBuilder);
  private contactRequestService = inject(ContactRequestService);
  private messageService = inject(MessageService);

  contactForm!: FormGroup;
  submitting = signal(false);
  submitSuccess = signal(false);

  // Static opening hours (can be made dynamic later)
  openingHours = [
    { day: 'Lundi', hours: '9h00 - 18h00' },
    { day: 'Mardi', hours: '9h00 - 18h00' },
    { day: 'Mercredi', hours: '9h00 - 18h00' },
    { day: 'Jeudi', hours: '9h00 - 20h00' },
    { day: 'Vendredi', hours: '9h00 - 20h00' },
    { day: 'Samedi', hours: '10h00 - 17h00' },
    { day: 'Dimanche', hours: 'Fermé' }
  ];

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.contactForm = this.fb.group({
      firstName:   ['', nameValidators],
      lastName:    ['', nameValidators],
      email:       ['', emailRequiredValidators],
      phoneNumber: ['', phoneOptionalValidators],
      subject:     ['', [Validators.required, Validators.minLength(3)]],
      message:     ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const formValue = this.contactForm.value;

    const dto: CreateContactRequestDto = {
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      phoneNumber: formValue.phoneNumber,
      subject: formValue.subject,
      message: formValue.message
    };

    this.contactRequestService.create(dto).subscribe({
      next: () => {
        this.submitSuccess.set(true);
        this.submitting.set(false);
        this.messageService.add({
          severity: 'success',
          summary: 'Message envoyé',
          detail: 'Votre message a été envoyé avec succès !'
        });
      },
      error: (err) => {
        this.submitting.set(false);
        const errorMsg = err.error?.message || "Erreur lors de l'envoi du message.Veuillez réessayer.";
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: errorMsg
        });
        console.error('Error creating contact request', err);
      }
    });
  }

  sendAnother(): void {
    this.submitSuccess.set(false);
    this.contactForm.reset();
  }
}

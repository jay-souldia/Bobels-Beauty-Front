import { Component, inject, signal } from '@angular/core';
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

import { GiftCardService } from '../../../../core/services/gift-card.service';
import { GiftCard, CreateGiftCardDto, UpdateGiftCardDto } from '../../../../core/models/gift-card.model';
import { ImageUploadComponent } from '../../../../shared/components/image-upload/image-upload.component';
import {
  DataTableComponent, TableColumn, TableAction, ToolbarConfig
} from '../../../../shared/components/data-table/data-table.component';

@Component({
  selector: 'app-gift-cards-management',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    CardModule, ButtonModule, InputTextModule, SelectModule,
    TextareaModule, InputNumberModule,
    ToastModule, ProgressSpinnerModule, IftaLabelModule, MessageModule,
    DataTableComponent, ImageUploadComponent
  ],
  providers: [MessageService],
  templateUrl: './gift-cards-management.component.html',
  styleUrl: './gift-cards-management.component.scss'
})
export class GiftCardsManagementComponent {
  readonly router        = inject(Router);
  private giftCardService = inject(GiftCardService);
  private messageService  = inject(MessageService);
  private fb              = inject(FormBuilder);

  showForm          = signal(false);
  isEditMode        = signal(false);
  editingGiftCardId = signal<string | null>(null);

  giftCardForm: FormGroup;

  statusOptions = [
    { label: 'Actif',   value: true  },
    { label: 'Inactif', value: false }
  ];

  giftCardsResource = rxResource({
    stream: () => this.giftCardService.getAllAdmin()
  });

  toolbarConfig: ToolbarConfig = { newLabel: 'Nouvelle Carte Cadeau' };

  tableColumns: TableColumn<GiftCard>[] = [
    { label: 'Nom', key: 'name', sortable: true, minWidth: '16rem' },
    { label: 'Prix', key: 'price', type: 'currency', sortable: true, minWidth: '9rem' },
    {
      label: 'Statut', key: 'isActive', type: 'tag', minWidth: '9rem',
      tagLabel: (row) => row.isActive ? 'Actif'   : 'Inactif',
      severity:  (row) => row.isActive ? 'success'  : 'danger'
    }
  ];

  tableActions: TableAction<GiftCard>[] = [
    {
      label: 'Modifier', icon: 'pencil',
      handler: (row) => this.editGiftCard(row)
    },
    {
      label: 'Supprimer', icon: 'trash', severity: 'danger',
      confirmMessage: (row) => `Êtes-vous sûr de vouloir supprimer la carte cadeau "${row.name}" ?`,
      handler: (row) => this.deleteGiftCard(row)
    }
  ];

  constructor() {
    this.giftCardForm = this.fb.group({
      name:        ['', [Validators.required, Validators.maxLength(200)]],
      description: [''],
      imageUrl:    [''],
      price:       [0, [Validators.required, Validators.min(0.01)]],
      isActive:    [true]
    });
  }

  reload(): void { this.giftCardsResource.reload(); }

  showCreateForm(): void {
    this.isEditMode.set(false);
    this.editingGiftCardId.set(null);
    this.giftCardForm.reset({ isActive: true, price: 0, imageUrl: '' });
    this.showForm.set(true);
  }

  editGiftCard(giftCard: GiftCard): void {
    this.isEditMode.set(true);
    this.editingGiftCardId.set(giftCard.id);
    this.giftCardForm.patchValue({
      name: giftCard.name, description: giftCard.description,
      imageUrl: giftCard.imageUrl ?? '',
      price: giftCard.price, isActive: giftCard.isActive
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.giftCardForm.reset();
    this.isEditMode.set(false);
    this.editingGiftCardId.set(null);
  }

  onImageUploaded(url: string): void {
    this.giftCardForm.patchValue({ imageUrl: url });
  }

  onImageRemoved(): void {
    this.giftCardForm.patchValue({ imageUrl: '' });
  }

  deleteGiftCard(giftCard: GiftCard): void {
    this.giftCardService.delete(giftCard.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Carte cadeau supprimée', detail: `"${giftCard.name}" supprimée avec succès.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de supprimer "${giftCard.name}".`, life: 5000 });
      }
    });
  }

  onDeleteSelected(giftCards: GiftCard[]): void {
    forkJoin(giftCards.map(g => this.giftCardService.delete(g.id))).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Suppression réussie', detail: `${giftCards.length} cartes cadeaux supprimées.`, life: 4000 });
        this.reload();
      },
      error: (err: any) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la suppression groupée.', life: 5000 });
      }
    });
  }

  saveGiftCard(): void {
    if (this.giftCardForm.invalid) { this.giftCardForm.markAllAsTouched(); return; }

    const f = this.giftCardForm.value;

    if (this.isEditMode() && this.editingGiftCardId()) {
      const dto: UpdateGiftCardDto = {
        name: f.name, description: f.description,
        imageUrl: f.imageUrl || undefined,
        price: f.price, isActive: f.isActive
      };
      this.giftCardService.update(this.editingGiftCardId()!, dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Carte cadeau mise à jour', detail: `"${f.name}" mise à jour avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de mettre à jour "${f.name}".`, life: 5000 }); }
      });
    } else {
      const dto: CreateGiftCardDto = {
        name: f.name, description: f.description,
        imageUrl: f.imageUrl || undefined,
        price: f.price
      };
      this.giftCardService.create(dto).subscribe({
        next: () => { this.messageService.add({ severity: 'success', summary: 'Carte cadeau créée', detail: `"${f.name}" créée avec succès.`, life: 4000 }); this.cancelForm(); this.reload(); },
        error: (err: any) => { console.error(err); this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `Impossible de créer "${f.name}".`, life: 5000 }); }
      });
    }
  }
}

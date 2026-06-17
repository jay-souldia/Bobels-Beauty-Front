import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressSpinnerModule } from 'primeng/progressspinner';

import { GiftCardService } from '../../../../core/services/gift-card.service';
import { CartService } from '../../../../core/services/cart.service';
import { ImageUrlPipe } from '../../../../shared/pipes/image-url.pipe';

@Component({
  selector: 'app-gift-cards',
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    ProgressSpinnerModule,
    ImageUrlPipe
  ],
  templateUrl: './gift-cards.component.html',
  styleUrl: './gift-cards.component.scss'
})
export class GiftCardsComponent {
  private giftCardService = inject(GiftCardService);
  readonly cartService    = inject(CartService);

  giftCardsResource = rxResource({
    stream: () => this.giftCardService.getAll()
  });

  // Terme de recherche
  searchTerm = signal<string>('');

  // Cartes filtrées par le terme de recherche (nom ou description)
  filteredGiftCards = computed(() => {
    const all  = this.giftCardsResource.value() ?? [];
    const term = this.searchTerm().trim().toLowerCase();
    if (!term) return all;
    return all.filter(g =>
      g.name.toLowerCase().includes(term) ||
      (g.description?.toLowerCase().includes(term) ?? false)
    );
  });

  retryLoad(): void {
    this.giftCardsResource.reload();
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }
}

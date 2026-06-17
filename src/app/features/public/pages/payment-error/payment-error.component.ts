import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { PaymentPendingService } from '../../../../core/services/payment-pending.service';

@Component({
  selector: 'app-payment-error',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './payment-error.component.html',
  styleUrl: './payment-error.component.scss'
})
export class PaymentErrorComponent implements OnInit {
  private router         = inject(Router);
  private pendingService = inject(PaymentPendingService);

  message    = signal('Le paiement n\'a pas pu être traité.');
  retryRoute = signal('/');
  retryLabel = signal('Retour à l\'accueil');

  constructor() {
    // getCurrentNavigation() doit être appelé dans le constructeur : la navigation
    // est terminée dans ngOnInit et extras.state serait null.
    const nav   = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as { message?: string } | undefined;
    if (state?.message) this.message.set(state.message);
  }

  ngOnInit(): void {
    // Lire le contexte sans consommer les données (l'utilisateur peut vouloir retry)
    const context = this.pendingService.peekContext();
    if (context === 'checkout') {
      this.retryRoute.set('/boutique/commander');
      this.retryLabel.set('Réessayer le paiement');
    } else if (context === 'booking') {
      this.retryRoute.set('/prestations');
      this.retryLabel.set('Réessayer la réservation');
    }
  }
}

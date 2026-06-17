import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { loadStripe } from '@stripe/stripe-js';
import { from, lastValueFrom } from 'rxjs';
import { concatMap, toArray } from 'rxjs/operators';

import { PaymentPendingService } from '../../../../core/services/payment-pending.service';
import { OrderService } from '../../../../core/services/order.service';
import { AppointmentService } from '../../../../core/services/appointment.service';
import { environment } from '../../../../core/config/environment.config';
import {
  PendingCheckout,
  PendingBooking,
  PendingBookingDto
} from '../../../../core/models/pending-payment.model';
import { Appointment, CreateAppointmentDto } from '../../../../core/models/appointment.model';

@Component({
  selector: 'app-payment-return',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payment-return.component.html',
  styleUrl: './payment-return.component.scss'
})
export class PaymentReturnComponent implements OnInit {
  private route              = inject(ActivatedRoute);
  private router             = inject(Router);
  private pendingService     = inject(PaymentPendingService);
  private orderService       = inject(OrderService);
  private appointmentService = inject(AppointmentService);

  /** Affiché uniquement si la vérification Stripe elle-même échoue avant redirect */
  readonly hasError = signal(false);

  async ngOnInit(): Promise<void> {
    // ── 1. Lire les params ajoutés par Stripe après le redirect 3DS ───────────
    const params          = this.route.snapshot.queryParamMap;
    const paymentIntentId = params.get('payment_intent');
    const clientSecret    = params.get('payment_intent_client_secret');
    const redirectStatus  = params.get('redirect_status');

    // ── 2. Effacer immédiatement les params sensibles de l'URL / l'historique ──
    //    Le client_secret ne doit pas rester visible dans la barre d'adresse
    //    ni dans l'historique du navigateur (logs serveur, partage de lien...).
    history.replaceState(null, '', window.location.pathname);

    // ── 3. Validation minimale des params ─────────────────────────────────────
    if (!paymentIntentId || !clientSecret || !redirectStatus) {
      this.abort('Paramètres de retour invalides ou manquants.');
      return;
    }

    // ── 4. Vérification du statut réel via le SDK Stripe ──────────────────────
    //    NE PAS faire confiance à redirect_status dans l'URL : il peut être
    //    falsifié. On interroge Stripe directement avec le client_secret.
    const stripe = await loadStripe(environment.stripePublicKey);
    if (!stripe) {
      this.abort('Impossible de charger le module de vérification Stripe.');
      return;
    }

    const { paymentIntent, error: stripeError } = await stripe.retrievePaymentIntent(clientSecret);

    if (stripeError || !paymentIntent) {
      this.abort(stripeError?.message ?? 'Impossible de vérifier le paiement auprès de Stripe.');
      return;
    }

    if (paymentIntent.status !== 'succeeded') {
      this.abort(this.mapStatus(paymentIntent.status));
      return;
    }

    // ── 5. Lecture unique des données pending (consume efface immédiatement) ───
    const pending = this.pendingService.consume();
    if (!pending) {
      this.abort('Session expirée ou données de commande introuvables. Veuillez recommencer.');
      return;
    }

    // ── 6. Finalisation côté backend selon le contexte ────────────────────────
    try {
      if (pending.context === 'checkout') {
        await this.finaliseCheckout(pending, paymentIntent.id);
      } else {
        await this.finaliseBooking(pending, paymentIntent.id);
      }
    } catch (err: any) {
      const msg = err?.error?.message ?? 'Erreur lors de la création de la commande. Contactez le support avec votre référence de paiement.';
      this.abort(msg);
    }
  }

  // ── Handlers de finalisation ──────────────────────────────────────────────

  private async finaliseCheckout(pending: PendingCheckout, paymentIntentId: string): Promise<void> {
    const order = await lastValueFrom(
      this.orderService.create({
        shippingAddress: pending.shippingAddress,
        deliveryMethod:  pending.deliveryMethod,
        notes:           pending.notes,
        shippingFee:     pending.shippingFee,
        paymentIntentId,
        items:           pending.items
      })
    );
    this.router.navigate(['/boutique/commande-confirmee', order.id]);
  }

  private async finaliseBooking(pending: PendingBooking, paymentIntentId: string): Promise<void> {
    const dtos: CreateAppointmentDto[] = pending.pendingDtos.map(
      (d: PendingBookingDto) => ({ ...d, paymentIntentId })
    );

    const appointments = await lastValueFrom(
      from(dtos).pipe(
        concatMap(dto => this.appointmentService.create(dto)),
        toArray()
      )
    ) as Appointment[];

    const confirmedBookings = appointments.map((apt, i) => ({
      ...pending.displayItems[i],
      token: apt.confirmationToken ?? ''
    }));

    this.router.navigate(['/reserver/confirmation'], {
      state: { confirmedBookings }
    });
  }

  // ── Utilitaires ───────────────────────────────────────────────────────────

  private abort(message: string): void {
    this.router.navigate(['/paiement/echoue'], { state: { message } });
  }

  private mapStatus(status: string): string {
    const labels: Record<string, string> = {
      requires_payment_method: 'Paiement refusé par votre banque.',
      requires_action:         'Authentification non complétée.',
      processing:              'Paiement en cours de traitement par votre banque.',
      canceled:                'Paiement annulé.',
      requires_capture:        'Paiement en attente de capture.',
    };
    return labels[status] ?? `Paiement non validé (statut : ${status}).`;
  }
}

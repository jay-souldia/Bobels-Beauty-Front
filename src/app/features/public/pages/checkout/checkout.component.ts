import {
  Component, OnInit, OnDestroy, AfterViewInit,
  inject, signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { lastValueFrom } from 'rxjs';
import { loadStripe, Stripe, StripeCardElement } from '@stripe/stripe-js';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DividerModule } from 'primeng/divider';
import { IftaLabelModule } from 'primeng/iftalabel';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { CartService } from '../../../../core/services/cart.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { OrderService } from '../../../../core/services/order.service';
import { PaymentPendingService } from '../../../../core/services/payment-pending.service';
import { environment } from '../../../../core/config/environment.config';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, TextareaModule,
    DividerModule, IftaLabelModule, ToastModule
  ],
  providers: [MessageService],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss'
})
export class CheckoutComponent implements OnInit, AfterViewInit, OnDestroy {
  private fb              = inject(FormBuilder);
  private router          = inject(Router);
  private paymentService  = inject(PaymentService);
  private orderService    = inject(OrderService);
  private messageService  = inject(MessageService);
  private pendingService  = inject(PaymentPendingService);
  readonly cart           = inject(CartService);

  form!: FormGroup;

  stripeReady = signal(false);
  stripeError = signal<string | null>(null);
  paying      = signal(false);

  private stripe: Stripe | null = null;
  private cardEl: StripeCardElement | null = null;

  ngOnInit(): void {
    this.form = this.fb.group({
      shippingAddress: ['', Validators.required],
      notes:           ['']
    });
  }

  async ngAfterViewInit(): Promise<void> {
    try {
      this.stripe = await loadStripe(environment.stripePublicKey);
      if (!this.stripe) { this.stripeError.set('Impossible de charger Stripe.'); return; }

      const elements = this.stripe.elements();
      this.cardEl    = elements.create('card', {
        style: {
          base: {
            color:           '#ffffff',
            fontFamily:      'Inter, sans-serif',
            fontSize:        '15px',
            '::placeholder': { color: '#6B7280' },
            iconColor:       '#7F5AF0'
          },
          invalid: { color: '#FF4D4D' }
        }
      });
      this.cardEl.mount('#stripe-card-element');
      this.cardEl.on('change', (e) => this.stripeError.set(e.error?.message ?? null));
      this.stripeReady.set(true);
    } catch (err) {
      this.stripeError.set('Erreur lors du chargement du module de paiement.');
    }
  }

  ngOnDestroy(): void { this.cardEl?.destroy(); }

  async onPay(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (!this.stripe || !this.cardEl) return;

    this.paying.set(true);
    this.stripeError.set(null);

    const amountCents = Math.round(this.cart.grandTotal() * 100);
    const items       = this.cart.items().map(i => i.itemType === 'giftCard'
      ? { itemType: 'GiftCard' as const, giftCardId: i.giftCardId, quantity: i.quantity }
      : { itemType: 'Product'  as const, productId:  i.product.id, quantity: i.quantity });

    try {
      // 1. Créer le PaymentIntent côté backend (montant recalculé serveur)
      const { clientSecret } = await lastValueFrom(
        this.paymentService.createOrderIntent({ items, currency: 'eur' })
      );

      // 2. Sauvegarder les données de commande avant tout redirect 3DS potentiel.
      //    Aucune donnée sensible (carte, secret) n'est stockée — uniquement le DTO de commande.
      this.pendingService.save({
        context:         'checkout',
        shippingAddress: this.form.value.shippingAddress,
        deliveryMethod:  'Standard',
        notes:           this.form.value.notes || undefined,
        shippingFee:     this.cart.shippingFee(),
        amountCents,
        items
      });

      // 3. Confirmer le paiement.
      //    return_url : utilisé uniquement si la banque exige un redirect 3DS.
      //    Sans 3DS, la promesse se résout inline et aucun redirect ne se produit.
      const { paymentIntent, error } = await this.stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: this.cardEl },
        return_url: `${window.location.origin}/paiement/retour`
      });

      if (error) {
        this.pendingService.clear();
        this.stripeError.set(error.message ?? 'Paiement refusé.');
        this.paying.set(false);
        return;
      }

      if (paymentIntent?.status !== 'succeeded') {
        this.pendingService.clear();
        this.stripeError.set('Le paiement n\'a pas pu être validé.');
        this.paying.set(false);
        return;
      }

      // 4. Succès inline (pas de redirect 3DS) : créer la commande directement
      const order = await lastValueFrom(
        this.orderService.create({
          shippingAddress: this.form.value.shippingAddress,
          deliveryMethod:  'Standard',
          notes:           this.form.value.notes || undefined,
          paymentIntentId: paymentIntent.id,
          shippingFee:     this.cart.shippingFee(),
          items
        })
      );

      this.pendingService.clear();
      this.cart.clear();
      this.router.navigate(['/boutique/commande-confirmee', order!.id]);

    } catch (err: any) {
      this.pendingService.clear();
      const msg = err?.error?.message ?? 'Une erreur est survenue lors de la commande.';
      this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg });
      this.paying.set(false);
    }
  }
}

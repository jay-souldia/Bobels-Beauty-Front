import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/environment.config';
import { PaymentType } from '../models/appointment.model';

export interface OrderIntentItem {
  itemType:    'Product' | 'GiftCard';
  productId?:  string;
  giftCardId?: string;
  quantity:    number;
}

export interface CreateOrderIntentDto {
  items:     OrderIntentItem[];
  currency?: string;
}

export interface AppointmentIntentItem {
  serviceId:   string;
  paymentType: PaymentType;
}

export interface CreateAppointmentIntentDto {
  items:     AppointmentIntentItem[];
  currency?: string;
}

export interface PaymentIntentResponse {
  clientSecret: string;
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http   = inject(HttpClient);
  private apiUrl = API_CONFIG.endpoints.public;

  /**
   * Crée un PaymentIntent pour une commande boutique.
   * Le montant est recalculé côté serveur à partir des produits — aucun montant n'est envoyé.
   */
  createOrderIntent(dto: CreateOrderIntentDto): Observable<PaymentIntentResponse> {
    return this.http.post<PaymentIntentResponse>(`${this.apiUrl}/payments/order-intent`, dto);
  }

  /**
   * Crée un PaymentIntent pour une ou plusieurs réservations.
   * Le montant (acompte/total) est recalculé côté serveur.
   */
  createAppointmentIntent(dto: CreateAppointmentIntentDto): Observable<PaymentIntentResponse> {
    return this.http.post<PaymentIntentResponse>(`${this.apiUrl}/payments/appointment-intent`, dto);
  }
}

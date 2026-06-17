import { Injectable } from '@angular/core';
import { PendingPayment, PendingPaymentInput } from '../models/pending-payment.model';

/**
 * Gère les données de paiement en attente stockées dans sessionStorage.
 *
 * Sécurité :
 *  - TTL de 30 minutes : toute donnée expirée est ignorée et supprimée.
 *  - consume() : lecture unique — les données sont effacées immédiatement après lecture.
 *  - Aucune donnée sensible (numéro de carte, secret Stripe) n'est jamais stockée.
 *  - Structure validée avant utilisation pour éviter les injections via storage tampering.
 */
@Injectable({ providedIn: 'root' })
export class PaymentPendingService {
  private readonly KEY    = 'stripe_pending_payment';
  private readonly TTL_MS = 30 * 60 * 1000; // 30 minutes

  /**
   * Persiste les données pending avant la confirmation Stripe.
   * expiresAt est calculé ici pour garantir un TTL côté service.
   */
  save(payload: PendingPaymentInput): void {
    const entry: PendingPayment = { ...payload, expiresAt: Date.now() + this.TTL_MS } as PendingPayment;
    try {
      sessionStorage.setItem(this.KEY, JSON.stringify(entry));
    } catch {
      // sessionStorage indisponible (mode privé restrictif, quota dépassé)
      // Le flux inline (sans redirect 3DS) continue de fonctionner normalement.
    }
  }

  /**
   * Lecture unique : retourne les données puis les supprime immédiatement.
   * Retourne null si absentes, expirées, ou structurellement invalides.
   */
  consume(): PendingPayment | null {
    const raw = sessionStorage.getItem(this.KEY);
    this.clear(); // suppression immédiate, même si parse échoue
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw) as PendingPayment;
      if (!this.isValid(parsed)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  /**
   * Lecture non-destructive du contexte uniquement (pour construire le bouton retry).
   * Ne consomme pas les données.
   */
  peekContext(): 'checkout' | 'booking' | null {
    const raw = sessionStorage.getItem(this.KEY);
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as Partial<PendingPayment>;
      if (!parsed?.expiresAt || parsed.expiresAt < Date.now()) {
        this.clear();
        return null;
      }
      return parsed.context ?? null;
    } catch {
      return null;
    }
  }

  /** Supprime explicitement les données (échec inline, annulation). */
  clear(): void {
    sessionStorage.removeItem(this.KEY);
  }

  // ── Validation de structure ──────────────────────────────────────────────

  private isValid(data: unknown): data is PendingPayment {
    if (!data || typeof data !== 'object') return false;
    const d = data as Record<string, unknown>;

    if (typeof d['expiresAt'] !== 'number' || d['expiresAt'] < Date.now()) return false;
    if (d['context'] !== 'checkout' && d['context'] !== 'booking') return false;

    if (d['context'] === 'checkout') return this.isValidCheckout(d);
    if (d['context'] === 'booking')  return this.isValidBooking(d);
    return false;
  }

  private isValidCheckout(d: Record<string, unknown>): boolean {
    return (
      typeof d['shippingAddress'] === 'string' && d['shippingAddress'].length > 0 &&
      typeof d['deliveryMethod']  === 'string' &&
      typeof d['shippingFee']     === 'number' &&
      typeof d['amountCents']     === 'number' && d['amountCents'] > 0 &&
      Array.isArray(d['items'])   && (d['items'] as unknown[]).length > 0
    );
  }

  private isValidBooking(d: Record<string, unknown>): boolean {
    return (
      Array.isArray(d['pendingDtos'])  && (d['pendingDtos'] as unknown[]).length > 0 &&
      Array.isArray(d['displayItems']) && (d['displayItems'] as unknown[]).length > 0 &&
      typeof d['serviceId'] === 'string'
    );
  }
}

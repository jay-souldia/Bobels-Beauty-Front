import { PaymentType } from './appointment.model';

// ── Checkout (boutique) ────────────────────────────────────────────────────

export interface PendingCheckoutItem {
  itemType:    'Product' | 'GiftCard';
  productId?:  string;
  giftCardId?: string;
  quantity:    number;
}

export interface PendingCheckout {
  context:         'checkout';
  expiresAt:       number;
  shippingAddress: string;
  deliveryMethod:  string;
  notes?:          string;
  shippingFee:     number;
  amountCents:     number;
  items:           PendingCheckoutItem[];
}

// ── Booking (rendez-vous) ──────────────────────────────────────────────────

/** DTO complet sauf paymentIntentId, ajouté depuis le param URL au retour */
export interface PendingBookingDto {
  serviceId:       string;
  employeeId:      string;
  appointmentDate: string;
  startTime:       string;
  firstName:       string;
  lastName:        string;
  email:           string;
  phoneNumber:     string;
  customerNote?:   string;
  paymentType:     PaymentType;
  amountPaid:      number;
}

export interface PendingBookingDisplayItem {
  serviceName:  string;
  employeeName: string;
  date:         string;
  time:         string;
}

export interface PendingBooking {
  context:      'booking';
  expiresAt:    number;
  pendingDtos:  PendingBookingDto[];
  serviceId:    string;
  displayItems: PendingBookingDisplayItem[];
}

// ── Union ──────────────────────────────────────────────────────────────────

export type PendingPayment = PendingCheckout | PendingBooking;

/** Union distribuée sans expiresAt — utilisée dans save() pour préserver le discriminant. */
export type PendingPaymentInput =
  | Omit<PendingCheckout, 'expiresAt'>
  | Omit<PendingBooking,  'expiresAt'>;

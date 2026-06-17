export interface Appointment {
  id: string;
  serviceId: string;
  serviceName?: string;
  employeeId?: string;
  employeeName?: string;
  customerId: string;
  customerFirstName?: string;
  customerLastName?: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  priceAtBooking: number;
  durationAtBooking?: number;
  notes?: string;
  confirmationToken?: string;

  // ── Paiement ─────────────────────────────────────────────────────────────
  paymentStatus?:   PaymentStatus;
  paymentType?:     PaymentType;
  amountPaid?:      number;
  depositAmount?:   number;
  paymentIntentId?: string;
}

export enum AppointmentStatus {
  Pending   = 'Pending',
  Confirmed = 'Confirmed',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
  NoShow    = 'NoShow'
}

export enum PaymentStatus {
  Pending  = 'Pending',
  Paid     = 'Paid',
  Failed   = 'Failed',
  Refunded = 'Refunded'
}

export enum PaymentType {
  Deposit = 'Deposit',  // Acompte 30 %
  Full    = 'Full'      // Paiement total
}

export interface CreateAppointmentDto {
  serviceId:       string;
  employeeId?:     string;
  appointmentDate: string;
  startTime:       string;
  firstName:       string;
  lastName:        string;
  email:           string;
  phoneNumber:     string;
  customerNote?:   string;

  // ── Paiement obligatoire ──────────────────────────────────────────────────
  paymentIntentId: string;
  paymentType:     PaymentType;
  amountPaid:      number;
}

export interface UpdateAppointmentDto {
  appointmentDate?: string;
  startTime?:       string;
  status?:          AppointmentStatus;
  notes?:           string;
}

export interface CancellationResult {
  refunded:       boolean;
  amountRefunded: number;
  message:        string;
}

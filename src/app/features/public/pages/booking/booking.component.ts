import {
  Component, OnInit, OnDestroy, AfterViewChecked,
  inject, signal, computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable, Subject, from, lastValueFrom } from 'rxjs';
import { concatMap, toArray } from 'rxjs/operators';
import { loadStripe, Stripe, StripeCardElement } from '@stripe/stripe-js';

import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DatePickerModule } from 'primeng/datepicker';
import { SelectModule } from 'primeng/select';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TextareaModule } from 'primeng/textarea';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { IftaLabelModule } from 'primeng/iftalabel';
import { DialogModule } from 'primeng/dialog';
import { DividerModule } from 'primeng/divider';
import { TagModule } from 'primeng/tag';
import { RadioButtonModule } from 'primeng/radiobutton';

import {
  nameValidators,
  emailRequiredValidators,
  phoneRequiredValidators,
} from '../../../../shared/utils/validation.utils';
import { ServiceService } from '../../../../core/services/service.service';
import { AppointmentService } from '../../../../core/services/appointment.service';
import { EmployeeService } from '../../../../core/services/employee.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { PaymentPendingService } from '../../../../core/services/payment-pending.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Service, AvailableSlot } from '../../../../core/models/service.model';
import { Appointment, PaymentType } from '../../../../core/models/appointment.model';
import { environment } from '../../../../core/config/environment.config';

// ─── Types locaux ─────────────────────────────────────────────────────────────

interface ServiceBookingItem {
  service: Service;
  selectedEmployeeId: string | null;
  selectedDate: Date | null;
  selectedSlot: AvailableSlot | null;
  rawSlots: AvailableSlot[];
  slotsLoading: boolean;
  slotsError: boolean;
}

interface ConfirmedBooking {
  serviceName:  string;
  employeeName: string;
  date:         string;
  time:         string;
  token:        string;
}

// ─── Component ────────────────────────────────────────────────────────────────

const DEPOSIT_RATE = 0.30;

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, FormsModule,
    CardModule, ButtonModule, InputTextModule,
    DatePickerModule, SelectModule, ProgressSpinnerModule,
    TextareaModule, ToastModule, IftaLabelModule,
    DialogModule, DividerModule, TagModule, RadioButtonModule
  ],
  providers: [MessageService],
  templateUrl: './booking.component.html',
  styleUrl: './booking.component.scss'
})
export class BookingComponent implements OnInit, OnDestroy, AfterViewChecked {
  private fb                 = inject(FormBuilder);
  private route              = inject(ActivatedRoute);
  private router             = inject(Router);
  private serviceService     = inject(ServiceService);
  private appointmentService = inject(AppointmentService);
  private employeeService    = inject(EmployeeService);
  private paymentService     = inject(PaymentService);
  private pendingService     = inject(PaymentPendingService);
  private messageService     = inject(MessageService);
  readonly authService       = inject(AuthService);

  // ── Navigation ─────────────────────────────────────────────────────────────
  currentStep = signal<1 | 2 | 3 | 4>(1);

  // ── Services sélectionnées ──────────────────────────────────────────────────
  bookingItems  = signal<ServiceBookingItem[]>([]);
  showAddDialog = signal(false);

  // ── Chargement initial ──────────────────────────────────────────────────────
  initialLoading = signal(true);
  initialError   = signal(false);

  // ── Formulaire client ───────────────────────────────────────────────────────
  clientForm!: FormGroup;

  // ── Paiement ────────────────────────────────────────────────────────────────
  selectedPaymentType = signal<PaymentType>(PaymentType.Deposit);
  stripeReady         = signal(false);
  stripeError         = signal<string | null>(null);
  paying              = signal(false);
  private stripe: Stripe | null = null;
  private cardEl: StripeCardElement | null = null;
  private stripeElementMounted = false;

  // ── Succès ──────────────────────────────────────────────────────────────────
  bookingSuccess    = signal(false);
  confirmedBookings = signal<ConfirmedBooking[]>([]);

  minDate  = new Date();
  apiBase  = environment.apiBase;
  PaymentType = PaymentType;
  DEPOSIT_RATE = DEPOSIT_RATE;

  // ── Guard ────────────────────────────────────────────────────────────────────
  showLeaveDialog  = signal(false);
  private leaveSubject = new Subject<boolean>();

  // ── Resources ───────────────────────────────────────────────────────────────
  allServicesResource = rxResource({ stream: () => this.serviceService.getAll() });
  employeesResource   = rxResource({ stream: () => this.employeeService.getActive() });

  // ── Computed ────────────────────────────────────────────────────────────────
  servicesAvailableToAdd = computed(() => {
    const all = this.allServicesResource.value() ?? [];
    const ids = new Set(this.bookingItems().map(i => i.service.id));
    return all.filter(s => s.isActive && !ids.has(s.id));
  });

  step2Valid = computed(() =>
    this.bookingItems().length > 0 &&
    this.bookingItems().every(i => i.selectedEmployeeId && i.selectedDate && i.selectedSlot)
  );

  totalPrice    = computed(() => this.bookingItems().reduce((s, i) => s + i.service.price, 0));
  totalDuration = computed(() => this.bookingItems().reduce((s, i) => s + i.service.durationMinutes, 0));
  depositAmount = computed(() => Math.round(this.totalPrice() * DEPOSIT_RATE * 100) / 100);
  amountToPay   = computed(() =>
    this.selectedPaymentType() === PaymentType.Deposit
      ? this.depositAmount()
      : this.totalPrice()
  );

  // ── Init ────────────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.initClientForm();
    const id = this.route.snapshot.paramMap.get('serviceId');
    if (!id) { this.initialError.set(true); this.initialLoading.set(false); return; }

    this.serviceService.getById(id).subscribe({
      next:  (s) => { this.addServiceToList(s); this.initialLoading.set(false); },
      error: ()  => { this.initialError.set(true); this.initialLoading.set(false); }
    });
  }

  initClientForm(): void {
    const user = this.authService.currentUser();
    this.clientForm = this.fb.group({
      firstName: [user?.firstName ?? '', nameValidators],
      lastName:  [user?.lastName  ?? '', nameValidators],
      email:     [user?.email     ?? '', emailRequiredValidators],
      phone:     ['',                    phoneRequiredValidators],
      notes:     [''],
    });
  }

  ngAfterViewChecked(): void {
    // Monter Stripe Card Element quand l'étape 4 est affichée
    if (this.currentStep() === 4 && !this.stripeElementMounted) {
      this.mountStripe();
    }
  }

  ngOnDestroy(): void { this.cardEl?.destroy(); }

  // ── Stripe ──────────────────────────────────────────────────────────────────

  private async mountStripe(): Promise<void> {
    const el = document.getElementById('stripe-card-element');
    if (!el || this.stripeElementMounted) return;
    this.stripeElementMounted = true;

    try {
      this.stripe = await loadStripe(environment.stripePublicKey);
      if (!this.stripe) { this.stripeError.set('Impossible de charger Stripe.'); return; }

      const elements = this.stripe.elements();
      this.cardEl    = elements.create('card', {
        style: {
          base: {
            color: '#ffffff', fontFamily: 'Inter, sans-serif', fontSize: '15px',
            '::placeholder': { color: '#6B7280' }, iconColor: '#7F5AF0'
          },
          invalid: { color: '#FF4D4D' }
        }
      });
      this.cardEl.mount('#stripe-card-element');
      this.cardEl.on('change', (e) => this.stripeError.set(e.error?.message ?? null));
      this.stripeReady.set(true);
    } catch {
      this.stripeError.set('Erreur lors du chargement du module de paiement.');
    }
  }

  // ── Service item management ─────────────────────────────────────────────────

  addServiceToList(service: Service): void {
    this.bookingItems.update(items => [
      ...items,
      { service, selectedEmployeeId: null, selectedDate: null,
        selectedSlot: null, rawSlots: [], slotsLoading: false, slotsError: false }
    ]);
    this.showAddDialog.set(false);
  }

  removeServiceItem(index: number): void {
    this.bookingItems.update(items => items.filter((_, i) => i !== index));
  }

  private updateItem(index: number, patch: Partial<ServiceBookingItem>): void {
    this.bookingItems.update(items => [
      ...items.slice(0, index),
      { ...items[index], ...patch },
      ...items.slice(index + 1)
    ]);
  }

  // ── Date / Employee / Slot ─────────────────────────────────────────────────

  onDateChange(index: number, date: Date | null): void {
    this.updateItem(index, { selectedDate: date, selectedEmployeeId: null, selectedSlot: null, rawSlots: [], slotsError: false });
  }

  onEmployeeChange(index: number, employeeId: string | null): void {
    this.updateItem(index, { selectedEmployeeId: employeeId, selectedSlot: null });
    if (employeeId) this.loadSlots(index);
  }

  onSlotChange(index: number, slot: AvailableSlot | null): void {
    this.updateItem(index, { selectedSlot: slot });
    if (!slot) return;
    const items       = this.bookingItems();
    const currentDate = items[index].selectedDate;
    if (!currentDate) return;
    items.forEach((item, i) => {
      if (i === index || !item.selectedSlot || !item.selectedDate) return;
      if (!this.isSameDate(item.selectedDate, currentDate)) return;
      if (item.selectedSlot.startTime < slot.endTime && item.selectedSlot.endTime > slot.startTime)
        this.updateItem(i, { selectedSlot: null });
    });
  }

  loadSlots(index: number): void {
    const item = this.bookingItems()[index];
    if (!item.selectedDate || !item.selectedEmployeeId) return;
    this.updateItem(index, { slotsLoading: true, slotsError: false, rawSlots: [], selectedSlot: null });
    const dateStr = this.formatDate(item.selectedDate);
    this.serviceService.getAvailableSlots(item.service.id, dateStr, item.selectedEmployeeId).subscribe({
      next:  (slots) => this.updateItem(index, { rawSlots: slots, slotsLoading: false }),
      error: ()      => this.updateItem(index, { slotsError: true, slotsLoading: false })
    });
  }

  getFilteredSlots(index: number): AvailableSlot[] {
    const items       = this.bookingItems();
    const currentItem = items[index];
    if (!currentItem.selectedDate) return currentItem.rawSlots;

    const now      = new Date();
    const isToday  = this.isSameDate(currentItem.selectedDate, now);
    const nowMins  = now.getHours() * 60 + now.getMinutes();

    let slots = isToday
      ? currentItem.rawSlots.filter(s => {
          const [h, m] = s.startTime.split(':').map(Number);
          return h * 60 + m > nowMins;
        })
      : currentItem.rawSlots;

    const blocked = items
      .filter((item, i) => i !== index && item.selectedSlot && item.selectedDate && this.isSameDate(item.selectedDate, currentItem.selectedDate!))
      .map(item => item.selectedSlot!);

    return blocked.length ? slots.filter(s => !blocked.some(b => s.startTime < b.endTime && s.endTime > b.startTime)) : slots;
  }

  // ── Paiement & soumission ─────────────────────────────────────────────────

  async onPay(): Promise<void> {
    if (!this.stripe || !this.cardEl) return;

    this.paying.set(true);
    this.stripeError.set(null);

    const f           = this.clientForm.value;
    const employees   = this.employeesResource.value() ?? [];
    const serviceId   = this.route.snapshot.paramMap.get('serviceId') ?? '';
    const intentItems = this.bookingItems().map(item => ({
      serviceId:   item.service.id,
      paymentType: this.selectedPaymentType()
    }));

    // Construire les DTOs et les infos d'affichage avant tout redirect potentiel
    const pendingDtos = this.bookingItems().map(item => ({
      serviceId:       item.service.id,
      employeeId:      item.selectedEmployeeId!,
      appointmentDate: this.formatDate(item.selectedDate!),
      startTime:       item.selectedSlot!.startTime,
      firstName:       f.firstName,
      lastName:        f.lastName,
      email:           f.email,
      phoneNumber:     f.phone,
      customerNote:    f.notes || undefined,
      paymentType:     this.selectedPaymentType(),
      amountPaid:      this.amountToPay()
    }));

    const displayItems = this.bookingItems().map(item => {
      const employee = employees.find(e => e.id === item.selectedEmployeeId);
      return {
        serviceName:  item.service.name,
        employeeName: employee?.fullName ?? '',
        date:         this.formatDateDisplay(item.selectedDate!),
        time:         item.selectedSlot!.startTime.substring(0, 5)
      };
    });

    try {
      // 1. Créer le PaymentIntent côté backend (montant recalculé serveur)
      const { clientSecret } = await lastValueFrom(
        this.paymentService.createAppointmentIntent({ items: intentItems, currency: 'eur' })
      );

      // 2. Sauvegarder les données avant tout redirect 3DS potentiel.
      //    Aucune donnée sensible (carte, secret) n'est stockée.
      this.pendingService.save({
        context: 'booking',
        pendingDtos,
        serviceId,
        displayItems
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

      // 4. Succès inline (pas de redirect 3DS) : créer les rendez-vous séquentiellement.
      //    concatMap garantit que chaque requête attend la précédente — le premier appel
      //    crée le profil client, les suivants le trouvent déjà existant (plus de race condition).
      const dtos = pendingDtos.map(d => ({ ...d, paymentIntentId: paymentIntent.id }));

      const appointments = await lastValueFrom(
        from(dtos).pipe(
          concatMap(dto => this.appointmentService.create(dto)),
          toArray()
        )
      ) as Appointment[];

      const confirmed = appointments.map((apt, i) => ({
        ...displayItems[i],
        token: apt.confirmationToken ?? ''
      }));

      this.pendingService.clear();
      this.confirmedBookings.set(confirmed);
      this.bookingSuccess.set(true);
      this.paying.set(false);

    } catch (err: any) {
      this.pendingService.clear();
      this.messageService.add({
        severity: 'error', summary: 'Erreur',
        detail: err?.error?.message ?? 'Une erreur est survenue. Veuillez réessayer.'
      });
      this.paying.set(false);
    }
  }

  // ── Navigation ──────────────────────────────────────────────────────────────

  goToStep(step: 1 | 2 | 3 | 4): void {
    if (step === 4) this.stripeElementMounted = false; // forcer le remontage
    this.currentStep.set(step);
    window.scrollTo(0, 0);
  }

  goBack(): void {
    const id = this.route.snapshot.paramMap.get('serviceId');
    this.router.navigate(id ? ['/service', id] : ['/prestations']);
  }

  goToHome():    void { this.router.navigate(['/']); }
  bookAnother(): void { this.router.navigate(['/prestations']); }

  // ── Guard de sortie ─────────────────────────────────────────────────────────

  hasUnsavedProgress(): boolean {
    if (this.bookingSuccess()) return false;
    return this.bookingItems().some(i => i.selectedEmployeeId || i.selectedSlot)
        || (this.clientForm?.dirty ?? false);
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (!this.hasUnsavedProgress()) return true;
    this.leaveSubject = new Subject<boolean>();
    this.showLeaveDialog.set(true);
    return this.leaveSubject.asObservable();
  }

  onLeaveConfirm(leave: boolean): void {
    this.showLeaveDialog.set(false);
    this.leaveSubject.next(leave);
    this.leaveSubject.complete();
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  formatDateDisplay(date: Date): string {
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  isSameDate(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  getEmployeeName(id: string | null): string {
    return id ? (this.employeesResource.value()?.find(e => e.id === id)?.fullName ?? '') : '';
  }
}

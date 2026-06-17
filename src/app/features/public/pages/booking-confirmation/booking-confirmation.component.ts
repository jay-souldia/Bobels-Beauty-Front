import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

interface ConfirmedBooking {
  serviceName:  string;
  employeeName: string;
  date:         string;
  time:         string;
  token:        string;
}

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './booking-confirmation.component.html',
  styleUrl: './booking-confirmation.component.scss'
})
export class BookingConfirmationComponent implements OnInit {
  private router = inject(Router);

  confirmedBookings = signal<ConfirmedBooking[]>([]);

  constructor() {
    // Lire l'état passé via router.navigate({ state: {...} })
    // Doit être fait dans le constructeur — la navigation est terminée dans ngOnInit.
    const nav   = this.router.getCurrentNavigation();
    const state = nav?.extras?.state as { confirmedBookings?: ConfirmedBooking[] } | undefined;
    if (state?.confirmedBookings?.length) {
      this.confirmedBookings.set(state.confirmedBookings);
    }
  }

  ngOnInit(): void {
    // Rediriger si aucune donnée (accès direct à l'URL)
    if (!this.confirmedBookings().length) {
      this.router.navigate(['/prestations']);
    }
  }
}

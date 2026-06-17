import { CanDeactivateFn } from '@angular/router';
import { BookingComponent } from './booking.component';

export const bookingDeactivateGuard: CanDeactivateFn<BookingComponent> = (component) =>
  component.canDeactivate();

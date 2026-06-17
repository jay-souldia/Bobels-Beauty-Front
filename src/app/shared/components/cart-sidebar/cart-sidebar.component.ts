import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';

import { CartService } from '../../../core/services/cart.service';
import { environment } from '../../../core/config/environment.config';
import { SHIPPING_THRESHOLD } from '../../../core/models/cart.model';

@Component({
  selector: 'app-cart-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, DividerModule],
  templateUrl: './cart-sidebar.component.html',
  styleUrl: './cart-sidebar.component.scss'
})
export class CartSidebarComponent {
  readonly cart    = inject(CartService);
  readonly apiBase = environment.apiBase;
  readonly SHIPPING_THRESHOLD = SHIPPING_THRESHOLD;

  thresholdLeft(): number {
    return Math.max(0, SHIPPING_THRESHOLD - this.cart.physicalTotal());
  }
}

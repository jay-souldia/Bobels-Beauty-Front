import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { CartService } from '../../../../core/services/cart.service';
import { environment } from '../../../../core/config/environment.config';
import { SHIPPING_THRESHOLD } from '../../../../core/models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, DividerModule],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent {
  readonly cart    = inject(CartService);
  readonly apiBase = environment.apiBase;
  readonly SHIPPING_THRESHOLD = SHIPPING_THRESHOLD;
}

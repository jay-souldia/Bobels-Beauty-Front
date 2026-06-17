import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { OrderService } from '../../../../core/services/order.service';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, DividerModule, ProgressSpinnerModule],
  templateUrl: './order-confirmation.component.html',
  styleUrl: './order-confirmation.component.scss'
})
export class OrderConfirmationComponent implements OnInit {
  private route        = inject(ActivatedRoute);
  private orderService = inject(OrderService);

  orderId = '';

  orderResource = rxResource({
    params: () => this.orderId,
    stream: ({ params }) => this.orderService.getById(params)
  });

  ngOnInit(): void {
    this.orderId = this.route.snapshot.paramMap.get('id') ?? '';
  }
}

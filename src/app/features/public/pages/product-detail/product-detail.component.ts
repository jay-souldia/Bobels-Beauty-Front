import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';

import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { TabsModule } from 'primeng/tabs';

import { ProductService } from '../../../../core/services/product.service';
import { CartService } from '../../../../core/services/cart.service';
import { Product } from '../../../../core/models/product.model';
import { environment } from '../../../../core/config/environment.config';
import { ImageUrlPipe } from '../../../../shared/pipes/image-url.pipe';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    ButtonModule, ProgressSpinnerModule, ToastModule, TagModule, DividerModule,
    TabsModule, ImageUrlPipe
  ],
  providers: [MessageService],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit {
  private route          = inject(ActivatedRoute);
  private productService = inject(ProductService);
  readonly cartService   = inject(CartService);
  private messageService = inject(MessageService);

  qty = signal(1);

  productResource = rxResource({
    params: () => this.route.snapshot.paramMap.get('id') ?? '',
    stream: ({ params }) => this.productService.getById(params)
  });

  ngOnInit(): void {}

  increment(): void { this.qty.update(q => q + 1); }
  decrement(): void { this.qty.update(q => Math.max(1, q - 1)); }

  /** Construit dynamiquement les onglets à partir des champs renseignés. */
  getInfoTabs(product: Product): { title: string; icon: string; content: string }[] {
    return [
      { title: "Mode d'emploi",         icon: 'pi pi-book',                 content: product.usageInstructions },
      { title: 'Composition',           icon: 'pi pi-list',                 content: product.composition },
      { title: "Précautions d'emploi",  icon: 'pi pi-exclamation-triangle', content: product.usagePrecautions }
    ].filter((t): t is { title: string; icon: string; content: string } =>
      !!t.content && t.content.trim().length > 0);
  }

  addToCart(product: Product): void {
    this.cartService.addItem(product, this.qty());
    this.messageService.add({
      severity: 'success',
      summary: 'Ajouté au panier',
      detail: `${this.qty()} × ${product.name}`,
      life: 2500
    });
    this.qty.set(1);
  }
}

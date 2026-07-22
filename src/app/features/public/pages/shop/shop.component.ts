import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { rxResource } from '@angular/core/rxjs-interop';

import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TagModule } from 'primeng/tag';

import { RouterLink } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { CartService } from '../../../../core/services/cart.service';
import { Product } from '../../../../core/models/product.model';
import { ImageUrlPipe } from '../../../../shared/pipes/image-url.pipe';

@Component({
  selector: 'app-shop',
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ButtonModule,
    SelectModule,
    ProgressSpinnerModule,
    TagModule,
    ImageUrlPipe
  ],
  templateUrl: './shop.component.html',
  styleUrl: './shop.component.scss'
})
export class ShopComponent {
  private productService = inject(ProductService);
  readonly cartService   = inject(CartService);

  // Fetch products with rxResource
  productsResource = rxResource({
    stream: () => this.productService.getAll()
  });

  // Signal for the selected category
  selectedCategory = signal<string | null>(null);

  // All active products
  activeProducts = computed(() => {
    return this.productsResource.value()?.filter(p => p.isActive) || [];
  });

  // Extracted categories from the active products list
  categories = computed(() => {
    const categorySet = new Set<string>();
    this.activeProducts().forEach(product => {
      if (product.category) {
        categorySet.add(product.category);
      }
    });

    return [
      { id: null, name: 'Toutes les catégories' },
      ...Array.from(categorySet).sort().map(c => ({ id: c, name: c }))
    ];
  });

  // Filter products by selected category
  filteredProducts = computed(() => {
    const category = this.selectedCategory();
    if (!category) {
      return this.activeProducts();
    }
    return this.activeProducts().filter(p => p.category === category);
  });

  retryLoad(): void {
    this.productsResource.reload();
  }

  clearFilter(): void {
    this.selectedCategory.set(null);
  }

  isOutOfStock(product: Product): boolean {
    return product.stockQuantity === 0;
  }

  isLowStock(product: Product): boolean {
    return product.stockQuantity > 0 && product.stockQuantity <= 5;
  }

  getStockLabel(product: Product): string {
    if (product.stockQuantity === 0) {
      return 'Rupture de stock';
    } else if (product.stockQuantity <= 5) {
      return 'Stock limité';
    }
    return 'En stock';
  }

  // ── Cards dépliables (bouton « voir ») ────────────────────
  expandedProducts = signal<Set<string>>(new Set());

  isExpanded(productId: string): boolean {
    return this.expandedProducts().has(productId);
  }

  toggleExpand(productId: string): void {
    this.expandedProducts.update(set => {
      const next = new Set(set);
      next.has(productId) ? next.delete(productId) : next.add(productId);
      return next;
    });
  }
}

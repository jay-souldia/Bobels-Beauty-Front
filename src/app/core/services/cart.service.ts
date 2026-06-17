import { Injectable, computed, signal } from '@angular/core';
import { CartItem, SHIPPING_FEE, SHIPPING_THRESHOLD } from '../models/cart.model';
import { Product } from '../models/product.model';
import { GiftCard } from '../models/gift-card.model';

const GIFT_CARD_STOCK = 9999; // les cartes cadeaux ne sont pas limitées par un stock

const STORAGE_KEY = 'bb_cart';

@Injectable({ providedIn: 'root' })
export class CartService {

  // ── État ────────────────────────────────────────────────────────────────────
  items = signal<CartItem[]>(this.loadFromStorage());

  // ── Computed ────────────────────────────────────────────────────────────────
  totalItems  = computed(() => this.items().reduce((n, i) => n + i.quantity, 0));
  itemsTotal  = computed(() => this.items().reduce((s, i) => s + i.product.price * i.quantity, 0));

  // Sous-total des seuls articles physiques (les cartes cadeaux sont exonérées de port).
  physicalTotal = computed(() =>
    this.items()
      .filter(i => i.itemType !== 'giftCard')
      .reduce((s, i) => s + i.product.price * i.quantity, 0));

  private hasPhysicalItems = computed(() => this.items().some(i => i.itemType !== 'giftCard'));

  shippingFee = computed(() => {
    if (!this.hasPhysicalItems()) return 0; // panier 100 % cartes cadeaux → aucun frais de port
    return this.physicalTotal() >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  });
  grandTotal  = computed(() => this.itemsTotal() + this.shippingFee());

  isOpen = signal(false); // état de la sidebar panier

  // ── Méthodes ────────────────────────────────────────────────────────────────

  openCart():  void { this.isOpen.set(true); }
  closeCart(): void { this.isOpen.set(false); }
  toggleCart():void { this.isOpen.update(v => !v); }

  addItem(product: Product, quantity = 1): void {
    if (!product.isActive || product.stockQuantity <= 0) return;

    this.items.update(items => {
      const idx = items.findIndex(i => i.product.id === product.id);
      if (idx >= 0) {
        const updated = [...items];
        const newQty  = updated[idx].quantity + quantity;
        updated[idx]  = { ...updated[idx], quantity: Math.min(newQty, product.stockQuantity) };
        return updated;
      }
      return [...items, { product, quantity: Math.min(quantity, product.stockQuantity), itemType: 'product' }];
    });
    this.save();
    this.openCart();
  }

  /**
   * Ajoute une carte cadeau au panier. La carte est encapsulée dans un produit
   * « virtuel » (sans contrainte de stock) afin de réutiliser tout le flux panier.
   */
  addGiftCard(giftCard: GiftCard, quantity = 1): void {
    if (!giftCard.isActive) return;

    const pseudoProduct: Product = {
      id: giftCard.id,
      name: giftCard.name,
      description: giftCard.description,
      productCategoryId: '',
      price: giftCard.price,
      stockQuantity: GIFT_CARD_STOCK,
      imageUrl: giftCard.imageUrl,
      isActive: giftCard.isActive
    };

    this.items.update(items => {
      const idx = items.findIndex(i => i.product.id === giftCard.id);
      if (idx >= 0) {
        const updated = [...items];
        const newQty  = updated[idx].quantity + quantity;
        updated[idx]  = { ...updated[idx], quantity: Math.min(newQty, GIFT_CARD_STOCK) };
        return updated;
      }
      return [...items, { product: pseudoProduct, quantity, itemType: 'giftCard', giftCardId: giftCard.id }];
    });
    this.save();
    this.openCart();
  }

  removeItem(productId: string): void {
    this.items.update(items => items.filter(i => i.product.id !== productId));
    this.save();
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) { this.removeItem(productId); return; }
    this.items.update(items => {
      const idx = items.findIndex(i => i.product.id === productId);
      if (idx < 0) return items;
      const updated    = [...items];
      const maxQty     = updated[idx].product.stockQuantity;
      updated[idx]     = { ...updated[idx], quantity: Math.min(quantity, maxQty) };
      return updated;
    });
    this.save();
  }

  hasItem(productId: string): boolean {
    return this.items().some(i => i.product.id === productId);
  }

  getQuantity(productId: string): number {
    return this.items().find(i => i.product.id === productId)?.quantity ?? 0;
  }

  clear(): void {
    this.items.set([]);
    this.save();
  }

  // ── Persistence localStorage ─────────────────────────────────────────────────

  private loadFromStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) as CartItem[] : [];
    } catch {
      return [];
    }
  }

  private save(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items()));
  }
}

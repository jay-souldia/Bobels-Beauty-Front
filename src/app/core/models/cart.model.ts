import { Product } from './product.model';

export interface CartItem {
  product: Product;
  quantity: number;
}

export const SHIPPING_THRESHOLD = 50;   // livraison gratuite au-dessus de 50 €
export const SHIPPING_FEE       = 4.99; // frais de port standard

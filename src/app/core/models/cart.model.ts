import { Product } from './product.model';

export type CartItemType = 'product' | 'giftCard';

export interface CartItem {
  /**
   * Représentation produit de la ligne. Pour une carte cadeau, c'est un produit
   * « virtuel » construit à partir de la carte (mêmes champs : id, nom, prix, image),
   * ce qui permet de réutiliser tout l'affichage et les totaux existants.
   */
  product: Product;
  quantity: number;
  itemType?: CartItemType; // 'product' par défaut
  giftCardId?: string;     // renseigné uniquement pour les cartes cadeaux
}

export const SHIPPING_THRESHOLD = 50;   // livraison gratuite au-dessus de 50 €
export const SHIPPING_FEE       = 4.99; // frais de port standard

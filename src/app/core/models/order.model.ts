export interface Order {
  id: string;
  customerId: string;
  customerName?: string;
  customerFirstName?: string;
  customerLastName?: string;
  customerEmail?: string;
  orderNumber?: string;
  orderDate: string;
  status: OrderStatus;
  totalAmount: number;
  shippingAddress?: string;
  billingAddress?: string;
  paymentMethod?: string;
  paymentStatus: OrderPaymentStatus;
  trackingNumber?: string;
  notes?: string;
  orderItems?: OrderItem[];
}

export enum OrderStatus {
  Pending    = 'Pending',
  Processing = 'Processing',   // En préparation (= InPreparation côté backend)
  Shipped    = 'Shipped',
  Delivered  = 'Delivered',
  Cancelled  = 'Cancelled',
  Refunded   = 'Refunded'
}

export enum OrderPaymentStatus {
  Pending = 'Pending',
  Paid = 'Paid',
  Failed = 'Failed',
  Refunded = 'Refunded'
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName?: string;
  quantity: number;
  priceAtPurchase: number;
  subtotal: number;
}

export interface CreateOrderDto {
  shippingAddress: string;
  deliveryMethod?: string;
  notes?: string;
  paymentIntentId: string;
  shippingFee: number;
  items: CreateOrderItemDto[];
}

export type CreateOrderItemType = 'Product' | 'GiftCard';

export interface CreateOrderItemDto {
  itemType: CreateOrderItemType;
  productId?: string;
  giftCardId?: string;
  quantity: number;
}

export interface UpdateOrderStatusDto {
  status: OrderStatus;
  trackingNumber?: string;
  notes?: string;
}

export interface UpdateOrderDto {
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
  trackingNumber?: string;
  notes?: string;
}

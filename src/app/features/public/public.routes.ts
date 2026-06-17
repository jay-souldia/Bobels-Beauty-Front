import { Routes } from '@angular/router';
import { bookingDeactivateGuard } from './pages/booking/booking-deactivate.guard';
import { authGuard } from '../../core/guards/auth.guard';

export const publicRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'prestations',
    loadComponent: () => import('./pages/services/services.component').then(m => m.ServicesComponent)
  },
  {
    path: 'prestations/:id',
    loadComponent: () => import('./pages/service-detail/service-detail.component').then(m => m.ServiceDetailComponent)
  },
  {
    path: 'reserver/:serviceId',
    canActivate: [authGuard],          // compte requis pour réserver + payer
    canDeactivate: [bookingDeactivateGuard],
    loadComponent: () => import('./pages/booking/booking.component').then(m => m.BookingComponent)
  },
  {
    path: 'formations',
    loadComponent: () => import('./pages/trainings/trainings.component').then(m => m.TrainingsComponent)
  },
  {
    path: 'cartes-cadeaux',
    loadComponent: () => import('./pages/gift-cards/gift-cards.component').then(m => m.GiftCardsComponent)
  },

  // ── Boutique ──────────────────────────────────────────────────────────────
  {
    path: 'boutique',
    loadComponent: () => import('./pages/shop/shop.component').then(m => m.ShopComponent)
  },
  {
    path: 'boutique/panier',
    loadComponent: () => import('./pages/cart/cart.component').then(m => m.CartComponent)
  },
  {
    path: 'boutique/commander',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/checkout/checkout.component').then(m => m.CheckoutComponent)
  },
  {
    path: 'boutique/commande-confirmee/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/order-confirmation/order-confirmation.component').then(m => m.OrderConfirmationComponent)
  },
  {
    path: 'boutique/:id',
    loadComponent: () => import('./pages/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
  },

  // ── Mon compte ───────────────────────────────────────────────────────────
  {
    path: 'mon-compte/commandes',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/my-orders/my-orders.component').then(m => m.MyOrdersComponent)
  },

  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent)
  },

  // ── Paiement Stripe — retour & erreur ─────────────────────────────────────
  {
    path: 'paiement/retour',
    loadComponent: () => import('./pages/payment-return/payment-return.component').then(m => m.PaymentReturnComponent)
  },
  {
    path: 'paiement/echoue',
    loadComponent: () => import('./pages/payment-error/payment-error.component').then(m => m.PaymentErrorComponent)
  },

  // ── Confirmation réservation (post-redirect 3DS) ───────────────────────────
  {
    path: 'reserver/confirmation',
    loadComponent: () => import('./pages/booking-confirmation/booking-confirmation.component').then(m => m.BookingConfirmationComponent)
  }
];

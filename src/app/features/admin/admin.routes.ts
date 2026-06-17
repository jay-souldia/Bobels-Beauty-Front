import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'prestations',
    loadComponent: () => import('./pages/services-management/services-management.component').then(m => m.ServicesManagementComponent)
  },
  {
    path: 'rendez-vous',
    loadComponent: () => import('./pages/appointments-management/appointments-management.component').then(m => m.AppointmentsManagementComponent)
  },
  {
    path: 'clients',
    loadComponent: () => import('./pages/customers-management/customers-management.component').then(m => m.CustomersManagementComponent)
  },
  {
    path: 'produits',
    loadComponent: () => import('./pages/products-management/products-management.component').then(m => m.ProductsManagementComponent)
  },
  {
    path: 'cartes-cadeaux',
    loadComponent: () => import('./pages/gift-cards-management/gift-cards-management.component').then(m => m.GiftCardsManagementComponent)
  },
  {
    path: 'commandes',
    loadComponent: () => import('./pages/orders-management/orders-management.component').then(m => m.OrdersManagementComponent)
  },
  {
    path: 'formations',
    loadComponent: () => import('./pages/trainings-management/trainings-management.component').then(m => m.TrainingsManagementComponent)
  },
  {
    path: 'categories',
    loadComponent: () => import('./pages/categories-management/categories-management.component').then(m => m.CategoriesManagementComponent)
  },
  {
    path: 'avis',
    loadComponent: () => import('./pages/reviews-management/reviews-management.component').then(m => m.ReviewsManagementComponent)
  },
  {
    path: 'employes',
    loadComponent: () => import('./pages/employees-management/employees-management.component').then(m => m.EmployeesManagementComponent)
  },
  {
    path: 'parametres',
    loadComponent: () => import('./pages/settings/settings.component').then(m => m.SettingsComponent)
  }
];

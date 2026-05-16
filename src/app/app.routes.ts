import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', loadComponent: () =>
      import('./modules/home/home.component').then(m => m.HomeComponent) },
  { path: 'login', loadComponent: () =>
      import('./modules/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () =>
      import('./modules/auth/register/register.component').then(m => m.RegisterComponent) },

  // Produits (public)
  { path: 'products', loadComponent: () =>
      import('./modules/products/product-list/product-list.component')
        .then(m => m.ProductListComponent) },
  // Seller : créer/modifier produit
  { path: 'products/new',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['SELLER', 'ADMIN'] },
    loadComponent: () =>
      import('./modules/products/product-form/product-form.component')
        .then(m => m.ProductFormComponent) },
  
  { path: 'products/:id/edit',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['SELLER', 'ADMIN'] },
    loadComponent: () =>
      import('./modules/products/product-form/product-form.component')
        .then(m => m.ProductFormComponent) },

  { path: 'products/:id', loadComponent: () =>
      import('./modules/products/product-detail/product-detail.component')
        .then(m => m.ProductDetailComponent) },

  // Panier & Commandes
  { path: 'cart',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/cart/cart.component').then(m => m.CartComponent) },

  // Checkout
  { path: 'checkout',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/checkout/checkout.component')
        .then(m => m.CheckoutComponent) },

  // Orders — accessible à tous les rôles connectés
  { path: 'orders',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/orders/orders.component').then(m => m.OrdersComponent) },

  { path: 'profile',
    canActivate: [AuthGuard],
    loadComponent: () =>
      import('./modules/profile/profile.component').then(m => m.ProfileComponent) },

  // Dashboards
  { path: 'dashboard/admin',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN'] },
    loadComponent: () =>
      import('./modules/dashboard/admin/admin.component')
        .then(m => m.AdminComponent) },
  { path: 'dashboard/seller',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['SELLER', 'ADMIN'] },
    loadComponent: () =>
      import('./modules/dashboard/seller/seller.component')
        .then(m => m.SellerComponent) },

  // Admin : gestion utilisateurs et catégories
  { path: 'admin/users',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN'] },
    loadComponent: () =>
      import('./modules/admin/users/admin-users/admin-users.component')
        .then(m => m.AdminUsersComponent) },
  { path: 'admin/categories',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN'] },
    loadComponent: () =>
      import('./modules/admin/categories/admin-categories/admin-categories.component')
        .then(m => m.AdminCategoriesComponent) },

  { path: '**',
    loadComponent: () =>
      import('./modules/not-found/not-found/not-found.component')
        .then(m => m.NotFoundComponent)}
];
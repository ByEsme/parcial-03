import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'BookNook · Tu próxima gran historia',
    loadComponent: () =>
      import('./features/welcome/welcome.component').then((m) => m.WelcomeComponent),
  },
  {
    path: 'tienda',
    title: 'Tienda · BookNook',
    loadComponent: () => import('./features/store/store.component').then((m) => m.StoreComponent),
  },
  {
    path: 'carrito',
    title: 'Tu carrito · BookNook',
    loadComponent: () =>
      import('./features/cart/cart-page.component').then((m) => m.CartPageComponent),
  },
  { path: '**', redirectTo: '' },
];

import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/main-page/main-page.component').then(
        (m) => m.MainPageComponent,
      ),
    title: 'Cerb (CRBRVS) – Romanian Rapper | Music, Merch & Contact',
  },
  {
    path: '404',
    loadComponent: () =>
      import('./components/page-not-found/page-not-found.component').then(
        (m) => m.PageNotFoundComponent,
      ),
    title: '404: Page Not Found – Cerb Rap Hive',
  },
  {
    path: '**',
    redirectTo: '404',
  },
];

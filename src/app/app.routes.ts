import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/main-page/main-page.component').then(
        (m) => m.MainPageComponent,
      ),
    title: 'Cerb (CRBRVS) – Rapper Andrei Cerga | Official Site',
  },
  {
    path: 'privacy',
    loadComponent: () =>
      import('./components/privacy-policy/privacy-policy.component').then(
        (m) => m.PrivacyPolicyComponent,
      ),
    title: 'Privacy Policy – Cerb Rap Hive',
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

import { Routes } from '@angular/router';

import { OngletsPage } from './pages/onglets/onglets.page';

export const routes: Routes = [
  {
    path: '',
    component: OngletsPage,
    children: [
      {
        path: 'accueil',
        loadComponent: () => import('./pages/accueil/accueil.page').then((m) => m.AccueilPage),
      },
      {
        path: 'demarches',
        loadComponent: () =>
          import('./pages/demarches/demarches.page').then((m) => m.DemarchesPage),
      },
      {
        path: 'demarches/:id',
        loadComponent: () =>
          import('./pages/demarche-detail/demarche-detail.page').then((m) => m.DemarcheDetailPage),
      },
      {
        path: 'lieux',
        loadComponent: () => import('./pages/lieux/lieux.page').then((m) => m.LieuxPage),
      },
      {
        path: 'agenda',
        loadComponent: () => import('./pages/agenda/agenda.page').then((m) => m.AgendaPage),
      },
      {
        path: 'aide',
        loadComponent: () => import('./pages/aide/aide.page').then((m) => m.AidePage),
      },
      { path: '', redirectTo: 'accueil', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'accueil' },
];

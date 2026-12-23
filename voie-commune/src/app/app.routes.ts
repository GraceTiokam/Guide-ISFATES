import { Routes } from '@angular/router';

/** Chaque page est chargée à la demande, dans son propre fichier JavaScript. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'trajets' },
  {
    path: 'trajets',
    title: 'Trajets | Voie commune',
    loadComponent: () => import('./features/rides/ride-list-page').then((m) => m.RideListPage),
  },
  {
    path: 'trajets/:id',
    title: 'Détail du trajet | Voie commune',
    loadComponent: () => import('./features/rides/ride-detail-page').then((m) => m.RideDetailPage),
  },
  {
    path: 'trajets/:id/modifier',
    title: 'Modifier un trajet | Voie commune',
    loadComponent: () => import('./features/ride-form/ride-form-page').then((m) => m.RideFormPage),
  },
  {
    path: 'publier',
    title: 'Publier un trajet | Voie commune',
    loadComponent: () => import('./features/ride-form/ride-form-page').then((m) => m.RideFormPage),
  },
  {
    path: 'mes-trajets',
    title: 'Mes trajets | Voie commune',
    loadComponent: () => import('./features/my-rides/my-rides-page').then((m) => m.MyRidesPage),
  },
  {
    path: '**',
    title: 'Page introuvable | Voie commune',
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];

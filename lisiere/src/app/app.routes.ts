import { Routes } from '@angular/router';
import { confirmerAbandon } from './pages/saisie/confirmer-abandon.guard';

const ficheEspece = () => import('./pages/espece/espece.page').then((m) => m.EspecePage);
const saisie = () => import('./pages/saisie/saisie.page').then((m) => m.SaisiePage);

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/onglets/onglets.page').then((m) => m.OngletsPage),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'autour' },
      {
        path: 'autour',
        title: 'Autour, Lisière',
        loadComponent: () => import('./pages/autour/autour.page').then((m) => m.AutourPage),
      },
      { path: 'autour/espece/:id', loadComponent: ficheEspece },
      {
        path: 'autour/a-propos',
        title: 'À propos, Lisière',
        loadComponent: () => import('./pages/a-propos/a-propos.page').then((m) => m.AProposPage),
      },
      {
        path: 'recherche',
        title: 'Rechercher, Lisière',
        loadComponent: () =>
          import('./pages/recherche/recherche.page').then((m) => m.RecherchePage),
      },
      { path: 'recherche/espece/:id', loadComponent: ficheEspece },
      {
        path: 'carnet',
        title: 'Carnet, Lisière',
        loadComponent: () => import('./pages/carnet/carnet.page').then((m) => m.CarnetPage),
      },
      {
        path: 'carnet/observation/:id',
        title: 'Observation, Lisière',
        loadComponent: () =>
          import('./pages/observation/observation.page').then((m) => m.ObservationPage),
      },
      { path: 'carnet/espece/:id', loadComponent: ficheEspece },
    ],
  },
  {
    path: 'saisie',
    title: 'Nouvelle observation, Lisière',
    loadComponent: saisie,
    canDeactivate: [confirmerAbandon],
  },
  {
    path: 'saisie/:id',
    title: 'Modifier l’observation, Lisière',
    loadComponent: saisie,
    canDeactivate: [confirmerAbandon],
  },
  { path: '**', redirectTo: '' },
];

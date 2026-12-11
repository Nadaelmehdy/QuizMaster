
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/accueil/accueil').then((m) => m.Accueil),
  },
  {
    path: 'catalogue',
    loadComponent: () =>
      import('./features/catalogue/catalogue').then((m) => m.Catalogue),
  },
  {
    path: 'resultats',
    loadComponent: () =>
      import('./features/resultats/resultats').then((m) => m.Resultats),
  },
];

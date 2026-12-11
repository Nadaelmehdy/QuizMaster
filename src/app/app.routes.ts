
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'resultats',
    loadComponent: () =>
      import('./features/resultats/resultats').then((m) => m.Resultats),
  },
  {
    path: 'historique',
    loadComponent: () =>
      import('./features/historique/historique').then((m) => m.Historique),
  },

  // Garder ici les autres routes de l'équipe.
];

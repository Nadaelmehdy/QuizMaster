import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'resultats',
    loadComponent: () =>
      import('./features/resultats/resultats').then((m) => m.Resultats),
  },
  // les autres routes de l'équipe restent ici
];
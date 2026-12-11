import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'resultats',
    loadComponent: () =>
      import('./features/resultats/resultats').then((m) => m.Resultats),
  },
  {
    path: 'creer-quiz',
    loadComponent: () =>
      import('./features/creer-quiz/creer-quiz').then((m) => m.CreerQuiz),
  },
];
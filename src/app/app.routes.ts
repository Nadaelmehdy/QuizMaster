import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'passage-quiz/:id',
    loadComponent: () =>
      import('./features/passage-quiz/passage-quiz')
        .then((m) => m.PassageQuiz),
  },
  {
    path: 'creer-quiz',
    loadComponent: () =>
      import('./features/creer-quiz/creer-quiz')
        .then((m) => m.CreerQuiz),
  },
  {
    path: 'resultats',
    loadComponent: () =>
      import('./features/resultats/resultats')
        .then((m) => m.Resultats),
  },
  {
    path: 'historique',
    loadComponent: () =>
      import('./features/historique/historique')
        .then((m) => m.Historique),
  },
];

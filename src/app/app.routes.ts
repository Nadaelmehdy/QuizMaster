import { Routes } from '@angular/router';

export const routes: Routes = [
  {
  path: 'passage-quiz/:id',
  loadComponent: () =>
    import('./features/passage-quiz/passage-quiz')
      .then((m) => m.PassageQuiz),
  },
  // les autres routes de l'équipe restent ici
]; 
  {
    path: 'creer-quiz',
    loadComponent: () =>
      import('./features/creer-quiz/creer-quiz').then((m) => m.CreerQuiz),
  },
];

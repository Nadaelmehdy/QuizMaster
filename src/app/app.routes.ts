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
    path: 'creer-quiz/:id',
    loadComponent: () =>
      import('./features/creer-quiz/creer-quiz')
        .then((m) => m.CreerQuiz),
  },
  {
    path: 'gestion-quiz',
    loadComponent: () =>
      import('./features/gestion-quiz/gestion-quiz')
        .then((m) => m.GestionQuiz),
  },
    {
    path: 'professeur/resultats',
    loadComponent: () =>
      import('./features/resultats-professeur/resultats-professeur')
        .then((m) => m.ResultatsProfesseur),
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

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
  {
    path: 'professeur/etudiants',
    loadComponent: () =>
      import('./features/professeur/etudiants/student-list/student-list')
        .then((m) => m.StudentList),
  },

{
  path: 'professeur/etudiants/ajouter',
  loadComponent: () =>
    import('./features/professeur/etudiants/student-form/student-form')
      .then((m) => m.StudentForm),
},
{
  path: 'professeur/etudiants/modifier/:id',
  loadComponent: () =>
    import('./features/professeur/etudiants/student-form/student-form')
      .then((m) => m.StudentForm),
},
{
  path: 'professeur/etudiants/details/:id',
  loadComponent: () =>
    import('./features/professeur/etudiants/student-details/student-details')
      .then((m) => m.StudentDetails),
},
{
  path: 'professeur/dashboard',
  loadComponent: () =>
    import('./features/professeur/dashboard/dashboard')
      .then((m) => m.Dashboard),
},

];

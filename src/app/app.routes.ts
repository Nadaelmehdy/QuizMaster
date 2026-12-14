
import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login')
        .then((m) => m.Login),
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


  // Authentification Étudiant
  {
    path: 'login-etudiant',
    loadComponent: () =>
      import('./features/auth/student-login/student-login')
        .then((m) => m.StudentLogin),
  },

  // Authentification Professeur
  {
    path: 'login-professeur',
    loadComponent: () =>
      import('./features/auth/professor-login/professor-login')
        .then((m) => m.ProfessorLogin),
  },

  // Espace Étudiant protégé
  {
    path: 'espace-etudiant',
    canActivate: [roleGuard('STUDENT')],
    loadComponent: () =>
      import('./features/espace-etudiant/espace-etudiant')
        .then((m) => m.EspaceEtudiant),
  },

  // Espace Professeur protégé
  {
    path: 'espace-professeur',
    canActivate: [roleGuard('PROFESSOR')],
    loadComponent: () =>
      import('./features/espace-professeur/espace-professeur')
        .then((m) => m.EspaceProfesseur),
  },
  {
    path: '**',
    redirectTo: 'login',
  }
  // Les routes existantes restent non protégées pour l'instant.
];


/**
 * COMPTE PROFESSEUR DE DÉMONSTRATION
 *
 * Ce compte est temporaire et doit être remplacé par un vrai backend.
 * Le mot de passe n'est pas stocké en clair : seule son empreinte SHA-256 salée est conservée.
 *
 * Compte de démonstration :
 * email        : professeur.demo@quizmaster.local
 * mot de passe : Prof2026!
 */

export interface ComptesProfesseur {
  id: string;
  nom: string;
  email: string;
  sel: string;
  empreinteMotDePasse: string;
}

export const COMPTES_PROFESSEURS_DEMO: ComptesProfesseur[] = [
  {
    id: 'prof-demo-1',
    nom: 'Professeur Démo',
    email: 'professeur.demo@quizmaster.local',
    sel: 'quizmaster-demo-v1',
    empreinteMotDePasse: '321f00a15b3ef047d8f5efb6c337ad53b67bdedab178ee4b12307e3343789a1d',
  },
];

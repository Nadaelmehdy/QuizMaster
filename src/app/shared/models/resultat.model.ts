export interface Resultat {
  id: number;
  quizId: number;
  quizTitre: string;
  etudiantId: string;
  score: number;
  totalQuestions: number;
  pourcentage: number;
  date: string;
  reponsesCorrectes: number;
  reponsesIncorrectes: number;
}
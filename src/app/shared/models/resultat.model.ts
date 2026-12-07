export interface Resultat {
  id: number;
  quizId: number;
  quizTitre: string;
  score: number;
  totalQuestions: number;
  pourcentage: number;
  date: string;
  reponsesCorrectes: number;
  reponsesIncorrectes: number;
} 
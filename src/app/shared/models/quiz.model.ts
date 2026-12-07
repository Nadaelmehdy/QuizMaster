import { Question } from './question.model';

export interface Quiz {
  id: number;
  titre: string;
  description: string;
  categorie: string;
  difficulte: 'Facile' | 'Moyen' | 'Difficile';
  tempsParQuestion: number;
  questions: Question[];
}

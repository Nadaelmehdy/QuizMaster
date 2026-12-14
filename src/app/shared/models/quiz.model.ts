
import { Question } from './question.model';

export interface Quiz {
  id: number;
  titre: string;
  description: string;
  type: 'TEST' | 'EXAM';
  duree: number;
  questions: Question[];
  publie: boolean;
}

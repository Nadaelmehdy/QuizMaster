import { Reponse } from './reponse.model';

export interface Question {
  id: number;
  enonce: string;
  reponses: Reponse[];
  explication?: string;
}

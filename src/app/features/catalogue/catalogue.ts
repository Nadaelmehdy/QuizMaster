
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz';
import { CarteQuiz } from '../../shared/components/carte-quiz/carte-quiz';

const TOUS = 'Tous';
const TOUS_TYPES = 'Tous les types';

const normaliser = (texte: string): string =>
  texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

@Component({
  selector: 'app-catalogue',
  standalone: true,
  imports: [RouterLink, CarteQuiz],
  templateUrl: './catalogue.html',
  styleUrl: './catalogue.scss',
})
export class Catalogue {
  private quizService = inject(QuizService);

  quizzes = this.quizService.quizzes;

  recherche = signal('');
  typeSelectionne = signal(TOUS_TYPES);

  readonly types = [TOUS_TYPES, 'TEST', 'EXAM'];

  quizzesFiltres = computed(() => {
    const terme = normaliser(this.recherche());

    return this.quizzes().filter((quiz) => {
      const correspondRecherche = !terme ||
        normaliser(`${quiz.titre} ${quiz.description}`).includes(terme);

      const correspondType =
        this.typeSelectionne() === TOUS_TYPES ||
        quiz.type === this.typeSelectionne();

      return correspondRecherche && correspondType;
    });
  });

  filtresActifs = computed(
    () =>
      this.recherche().trim() !== '' ||
      this.typeSelectionne() !== TOUS_TYPES,
  );

  changerRecherche(valeur: string): void {
    this.recherche.set(valeur);
  }

  changerType(type: string): void {
    this.typeSelectionne.set(type);
  }

  reinitialiser(): void {
    this.recherche.set('');
    this.typeSelectionne.set(TOUS_TYPES);
  }
}

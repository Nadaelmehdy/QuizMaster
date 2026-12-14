import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz';

type Filtre = 'TOUS' | 'PUBLIES' | 'BROUILLONS';

@Component({
  selector: 'app-gestion-quiz',
  imports: [RouterLink],
  templateUrl: './gestion-quiz.html',
  styleUrl: './gestion-quiz.scss'
})
export class GestionQuiz {
  private readonly quizService = inject(QuizService);

  readonly quizzes = this.quizService.quizzes;
  readonly nombreQuiz = this.quizService.nombreQuiz;
  readonly quizPublies = this.quizService.quizPublies;
  readonly quizBrouillons = this.quizService.quizBrouillons;

  readonly filtre = signal<Filtre>('TOUS');

  readonly quizAffiches = computed(() => {
    switch (this.filtre()) {
      case 'PUBLIES':
        return this.quizPublies();
      case 'BROUILLONS':
        return this.quizBrouillons();
      default:
        return this.quizzes();
    }
  });

  changerFiltre(filtre: Filtre): void {
    this.filtre.set(filtre);
  }

  publierOuDepublier(id: number, publie: boolean): void {
    this.quizService.changerPublication(id, !publie);
  }

  supprimerQuiz(id: number): void {
    const confirmation = window.confirm(
      'Voulez-vous vraiment supprimer ce quiz ?'
    );

    if (confirmation) {
      this.quizService.supprimerQuiz(id);
    }
  }
}
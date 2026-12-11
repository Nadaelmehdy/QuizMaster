import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Quiz } from '../../models/quiz.model';

@Component({
  selector: 'app-carte-quiz',
  imports: [RouterLink],
  templateUrl: './carte-quiz.html',
  styleUrl: './carte-quiz.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarteQuiz {
  quiz = input<Quiz>();

  /** facile | moyen | difficile : sert au style du badge de difficulté. */
  niveau = computed(() => this.quiz()?.difficulte.toLowerCase() ?? '');
}

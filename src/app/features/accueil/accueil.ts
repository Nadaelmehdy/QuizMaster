import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz';
import { CarteQuiz } from '../../shared/components/carte-quiz/carte-quiz';

@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [RouterLink, CarteQuiz],
  templateUrl: './accueil.html',
  styleUrl: './accueil.scss',
})
export class Accueil {
  private quizService = inject(QuizService);

  nombreQuiz = this.quizService.nombreQuiz;
  quizzes = this.quizService.quizzes;

  nombreQuestions = computed(() =>
    this.quizzes().reduce((total, quiz) => total + quiz.questions.length, 0),
  );

  aLaUne = computed(() => this.quizzes().slice(0, 3));
}

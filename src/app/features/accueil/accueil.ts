
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz';

@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './accueil.html',
  styleUrl: './accueil.scss'
})
export class Accueil {

  private quizService = inject(QuizService);

  nombreQuiz = this.quizService.nombreQuiz;

  quizzes = this.quizService.quizzes;
}


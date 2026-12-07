
import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { QuizService } from '../../core/services/quiz';
import { Timer } from '../../core/services/timer';
import type { Quiz } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-passage-quiz',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './passage-quiz.html',
  styleUrl: './passage-quiz.scss'
})
export class PassageQuiz {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private quizService = inject(QuizService);
  timer = inject(Timer);

  quiz = signal<Quiz | null>(null);

  indexQuestion = signal(0);
  reponseSelectionnee = signal<number | null>(null);
  score = signal(0);
  correctionVisible = signal(false);

  questionActuelle = computed(() => {
    return this.quiz()?.questions[this.indexQuestion()] ?? null;
  });

  nombreQuestions = computed(() => {
    return this.quiz()?.questions.length ?? 0;
  });

  progression = computed(() => {
    if (this.nombreQuestions() === 0) return 0;

    return ((this.indexQuestion() + 1) / this.nombreQuestions()) * 100;
  });

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    const quizTrouve = this.quizService.quizzes().find(q => q.id === id);

    if (!quizTrouve) {
      this.router.navigate(['/catalogue']);
      return;
    }

    this.quiz.set(quizTrouve);
    this.timer.demarrer(quizTrouve.tempsParQuestion);
  }

  choisirReponse(index: number): void {
    if (this.correctionVisible()) return;

    this.reponseSelectionnee.set(index);
    this.correctionVisible.set(true);

    const question = this.questionActuelle();

    if (question?.reponses[index]?.estCorrecte) {
      this.score.update(score => score + 1);
    }

    this.timer.arreter();
  }

  questionSuivante(): void {
    if (this.indexQuestion() < this.nombreQuestions() - 1) {
      this.indexQuestion.update(index => index + 1);
      this.reponseSelectionnee.set(null);
      this.correctionVisible.set(false);

      const quiz = this.quiz();

      if (quiz) {
        this.timer.demarrer(quiz.tempsParQuestion);
      }
    } else {
      this.terminerQuiz();
    }
  }

  terminerQuiz(): void {
    this.timer.arreter();

    this.router.navigate(['/resultats'], {
      state: {
        quiz: this.quiz(),
        score: this.score(),
        totalQuestions: this.nombreQuestions()
      }
    });
  }
}


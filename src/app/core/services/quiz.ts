import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import type { Quiz } from '../../shared/models/quiz.model';

@Injectable({
  providedIn: 'root'
})
export class QuizService {

  private quizzesSignal = signal<Quiz[]>([]);

  quizzes = this.quizzesSignal.asReadonly();

  nombreQuiz = computed(() => this.quizzes().length);

  constructor(private http: HttpClient) {
    this.chargerQuizzes();
  }

  chargerQuizzes(): void {
    const quizzesSauvegardes = localStorage.getItem('quizmaster_quizzes');

    if (quizzesSauvegardes) {
      this.quizzesSignal.set(JSON.parse(quizzesSauvegardes));
    } else {
      this.http.get<Quiz[]>('assets/quiz.json').subscribe({
        next: (quizzes) => {
          this.quizzesSignal.set(quizzes);
        },
        error: (erreur) => {
          console.error('Erreur lors du chargement des quiz :', erreur);
        }
      });
    }
  }

  ajouterQuiz(quiz: Quiz): void {
    this.quizzesSignal.update(liste => [...liste, quiz]);
    this.sauvegarderQuizzes();
  }

  sauvegarderQuizzes(): void {
    localStorage.setItem(
      'quizmaster_quizzes',
      JSON.stringify(this.quizzes())
    );
  }

}
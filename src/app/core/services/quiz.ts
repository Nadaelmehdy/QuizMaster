import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import type { Quiz } from '../../shared/models/quiz.model';

const QUIZ_STORAGE_KEY = 'quizmaster_quiz';

@Injectable({
  providedIn: 'root'
})
export class QuizService {

  private quizzesSignal = signal<Quiz[]>([]);

  readonly quizzes = this.quizzesSignal.asReadonly();

  readonly nombreQuiz = computed(() => this.quizzes().length);

  readonly quizPublies = computed(() =>
    this.quizzes().filter(quiz => quiz.publie)
  );

  // AJOUT : les quiz non publiés (brouillons)
  readonly quizBrouillons = computed(() =>
    this.quizzes().filter(quiz => !quiz.publie)
  );

  constructor(private http: HttpClient) {
    this.chargerQuizzes();
  }

  // Charger les quiz
  chargerQuizzes(): void {
    const sauvegarde = localStorage.getItem(QUIZ_STORAGE_KEY);

    if (sauvegarde) {
      try {
        this.quizzesSignal.set(JSON.parse(sauvegarde) as Quiz[]);
      } catch (erreur) {
        console.error('Erreur de lecture des quiz :', erreur);
        this.quizzesSignal.set([]);
      }

      return;
    }

    this.http.get<Quiz[]>('assets/quiz.json').subscribe({
      next: (quiz) => {
        this.quizzesSignal.set(quiz);
        this.sauvegarderQuizzes();
      },
      error: (erreur) => {
        console.error('Erreur de chargement des quiz :', erreur);
        this.quizzesSignal.set([]);
      }
    });
  }

  // AJOUT : générer un nouvel identifiant unique pour un quiz
  genererIdQuiz(): number {
    const ids = this.quizzes().map(quiz => quiz.id);
    return ids.length > 0 ? Math.max(...ids) + 1 : 1;
  }

  // Ajouter un quiz
  ajouterQuiz(quiz: Quiz): void {
  const existe = this.quizzes().some(q => q.id === quiz.id);

  if (existe) {
    console.error('ID du quiz déjà utilisé :', quiz.id);
    return;
  }

  this.quizzesSignal.update(liste => [...liste, quiz]);
  this.sauvegarderQuizzes();
}

  // Modifier un quiz
  modifierQuiz(id: number, modifications: Partial<Quiz>): void {
    this.quizzesSignal.update(liste =>
      liste.map(quiz =>
        quiz.id === id
          ? { ...quiz, ...modifications, id: quiz.id }
          : quiz
      )
    );

    this.sauvegarderQuizzes();
  }

  // Supprimer un quiz
  supprimerQuiz(id: number): void {
    this.quizzesSignal.update(liste =>
      liste.filter(quiz => quiz.id !== id)
    );

    this.sauvegarderQuizzes();
  }

  // Publier ou dépublier un quiz
  changerPublication(id: number, publie: boolean): void {
    this.modifierQuiz(id, { publie });
  }

  // Récupérer un quiz par son ID
  obtenirQuiz(id: number): Quiz | undefined {
    return this.quizzes().find(quiz => quiz.id === id);
  }

  // Sauvegarder dans LocalStorage
  sauvegarderQuizzes(): void {
    localStorage.setItem(
      QUIZ_STORAGE_KEY,
      JSON.stringify(this.quizzes())
    );
  }
}
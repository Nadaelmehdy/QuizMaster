
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { QuizService } from '../../core/services/quiz';
import type { Quiz } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-creer-quiz',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './creer-quiz.html',
  styleUrl: './creer-quiz.scss'
})
export class CreerQuiz {

  private fb = inject(FormBuilder);
  private quizService = inject(QuizService);

  message = '';

  form = this.fb.group({
    titre: ['', Validators.required],
    description: ['', Validators.required],
    categorie: ['', Validators.required],
    difficulte: ['Facile', Validators.required],
    tempsParQuestion: [30, [Validators.required, Validators.min(5)]],

    questions: this.fb.array(
      Array.from({ length: 5 }, () => this.creerQuestion()),
      Validators.minLength(5)
    )
  });

  get questions(): FormArray {
    return this.form.get('questions') as FormArray;
  }

  creerQuestion() {
    return this.fb.group({
      enonce: ['', Validators.required],
      reponses: this.fb.array([
        ['', Validators.required],
        ['', Validators.required],
        ['', Validators.required],
        ['', Validators.required]
      ]),
      bonneReponse: [0, Validators.required]
    });
  }

  ajouterQuestion(): void {
    this.questions.push(this.creerQuestion());
  }

  supprimerQuestion(index: number): void {
    if (this.questions.length > 5) {
      this.questions.removeAt(index);
    }
  }

  ajouterQuiz(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.message = 'Veuillez remplir tous les champs correctement.';
      return;
    }

    const valeur = this.form.getRawValue();

    const quiz: Quiz = {
      id: Date.now(),
      titre: valeur.titre ?? '',
      description: valeur.description ?? '',
      categorie: valeur.categorie ?? '',
      difficulte: valeur.difficulte as Quiz['difficulte'],
      tempsParQuestion: Number(valeur.tempsParQuestion),

      questions: valeur.questions.map((question, index) => ({
        id: index + 1,
        enonce: question.enonce ?? '',
        reponses: question.reponses.map((texte, i) => ({
          id: i + 1,
          texte: texte ?? '',
          estCorrecte: i === Number(question.bonneReponse)
        }))
      }))
    };

    this.quizService.ajouterQuiz(quiz);

    this.message = 'Quiz créé avec succès !';
    this.form.reset({
      titre: '',
      description: '',
      categorie: '',
      difficulte: 'Facile',
      tempsParQuestion: 30
    });

    this.questions.clear();

    for (let i = 0; i < 5; i++) {
      this.questions.push(this.creerQuestion());
    }
  }
}

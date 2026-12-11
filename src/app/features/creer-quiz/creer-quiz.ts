import { Component, inject } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  ValidatorFn,
  Validators
} from '@angular/forms';

import { QuizService } from '../../core/services/quiz';
import { I18n } from '../../core/services/i18n';
import type { Quiz } from '../../shared/models/quiz.model';

const NB_QUESTIONS_MIN = 5;
const NB_REPONSES = 4;

/** Champ texte obligatoire : refuse aussi les chaînes ne contenant que des espaces. */
const texteObligatoire: ValidatorFn = (control) => {
  const valeur = control.value;
  return typeof valeur === 'string' && valeur.trim().length > 0
    ? null
    : { required: true };
};

/** Impose un nombre exact de réponses dans un FormArray. */
const exactementNReponses =
  (n: number): ValidatorFn =>
  (control) =>
    control instanceof FormArray && control.length === n
      ? null
      : { nombreReponses: { attendu: n } };

@Component({
  selector: 'app-creer-quiz',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './creer-quiz.html',
  styleUrl: './creer-quiz.scss'
})
export class CreerQuiz {
  private fb = inject(FormBuilder);
  private quizService = inject(QuizService);
  private i18n = inject(I18n);

  readonly nbQuestionsMin = NB_QUESTIONS_MIN;

  /** Clé de traduction du message affiché (et non le texte), pour suivre le changement de langue. */
  messageCle = '';
  messageType: 'succes' | 'erreur' = 'succes';

  form = this.fb.group({
    titre: this.fb.nonNullable.control('', texteObligatoire),
    description: this.fb.nonNullable.control('', texteObligatoire),
    categorie: this.fb.nonNullable.control('', texteObligatoire),
    difficulte: this.fb.nonNullable.control<Quiz['difficulte']>('Facile', Validators.required),
    tempsParQuestion: this.fb.nonNullable.control(30, [
      Validators.required,
      Validators.min(5),
      Validators.max(300)
    ]),
    questions: this.fb.array(
      Array.from({ length: NB_QUESTIONS_MIN }, () => this.creerQuestion()),
      Validators.minLength(NB_QUESTIONS_MIN)
    )
  });

  get questions() {
    return this.form.controls.questions;
  }

  t(cle: string): string {
    return this.i18n.traduire(cle);
  }

  /** Lettres des réponses selon la langue (A,B,C,D / أ,ب,ج,د). */
  get lettres(): string[] {
    return this.t('creerQuiz.lettres').split(',');
  }

  /** Crée une question : énoncé, 4 réponses et l'index de la bonne réponse (champ temporaire du formulaire). */
  creerQuestion() {
    return this.fb.group({
      enonce: this.fb.nonNullable.control('', texteObligatoire),
      reponses: this.fb.array(
        Array.from({ length: NB_REPONSES }, () =>
          this.fb.nonNullable.control('', texteObligatoire)
        ),
        exactementNReponses(NB_REPONSES)
      ),
      bonneReponse: new FormControl<number | null>(null, Validators.required)
    });
  }

  getReponses(question: AbstractControl): FormArray<FormControl<string>> {
    return question.get('reponses') as FormArray<FormControl<string>>;
  }

  choisirBonneReponse(question: AbstractControl, index: number): void {
    const controle = question.get('bonneReponse');
    controle?.setValue(index);
    controle?.markAsDirty();
    controle?.markAsTouched();
  }

  estInvalide(controle: AbstractControl | null | undefined): boolean {
    return !!controle && controle.invalid && (controle.touched || controle.dirty);
  }

  ajouterQuestion(): void {
    this.questions.push(this.creerQuestion());
  }

  supprimerQuestion(index: number): void {
    if (this.questions.length > NB_QUESTIONS_MIN) {
      this.questions.removeAt(index);
    }
  }

  ajouterQuiz(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messageType = 'erreur';
      this.messageCle = 'creerQuiz.erreurFormulaire';
      return;
    }

    const valeur = this.form.getRawValue();

    const quiz: Quiz = {
      id: Date.now(),
      titre: valeur.titre.trim(),
      description: valeur.description.trim(),
      categorie: valeur.categorie.trim(),
      difficulte: valeur.difficulte,
      tempsParQuestion: Number(valeur.tempsParQuestion),
      questions: valeur.questions.map((question, indexQuestion) => ({
        id: indexQuestion + 1,
        enonce: question.enonce.trim(),
        reponses: question.reponses.map((texte, indexReponse) => ({
          id: indexReponse + 1,
          texte: texte.trim(),
          estCorrecte: indexReponse === question.bonneReponse
        }))
      }))
    };

    this.quizService.ajouterQuiz(quiz);

    this.reinitialiserFormulaire();
    this.messageType = 'succes';
    this.messageCle = 'creerQuiz.succes';
  }

  private reinitialiserFormulaire(): void {
    this.questions.clear();
    for (let i = 0; i < NB_QUESTIONS_MIN; i++) {
      this.questions.push(this.creerQuestion());
    }

    this.form.reset();
    this.form.markAsPristine();
    this.form.markAsUntouched();
  } 
}
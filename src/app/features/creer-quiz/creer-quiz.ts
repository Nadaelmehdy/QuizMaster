import { Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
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

const texteObligatoire: ValidatorFn = (control) => {
  const valeur = control.value;

  return typeof valeur === 'string' && valeur.trim().length > 0
    ? null
    : { required: true };
};

const exactementNReponses =
  (n: number): ValidatorFn =>
  (control) =>
    control instanceof FormArray && control.length === n
      ? null
      : { nombreReponses: { attendu: n } };

@Component({
  selector: 'app-creer-quiz',
  imports: [ReactiveFormsModule],
  templateUrl: './creer-quiz.html',
  styleUrl: './creer-quiz.scss'
})
export class CreerQuiz {
  private fb = inject(FormBuilder);
  private quizService = inject(QuizService);
  private i18n = inject(I18n);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly nbQuestionsMin = NB_QUESTIONS_MIN;

  // Route /creer-quiz/:id => mode modification, /creer-quiz => mode création
  private readonly idBrut = this.route.snapshot.paramMap.get('id');
  readonly modeModification = this.idBrut !== null;
  private readonly quizId = this.idBrut !== null ? Number(this.idBrut) : null;

  // Devient true si l'id de l'URL ne correspond à aucun quiz
  readonly quizIntrouvable = signal(false);

  private formulaireCharge = false;

  messageCle = '';
  messageType: 'succes' | 'erreur' = 'succes';

  form = this.fb.group({
    titre: this.fb.nonNullable.control('', texteObligatoire),

    description: this.fb.nonNullable.control('', texteObligatoire),

    type: this.fb.nonNullable.control<'TEST' | 'EXAM'>(
      'TEST',
      Validators.required
    ),

    duree: this.fb.nonNullable.control(30, [
      Validators.required,
      Validators.min(1),
      Validators.max(300)
    ]),

    publie: this.fb.nonNullable.control(false),

    questions: this.fb.array(
      Array.from(
        { length: NB_QUESTIONS_MIN },
        () => this.creerQuestion()
      ),
      Validators.minLength(NB_QUESTIONS_MIN)
    )
  });

  constructor() {
    if (this.modeModification) {
      // Les quiz peuvent arriver après le démarrage (premier chargement) :
      // l'effect attend qu'ils soient disponibles, puis remplit le formulaire une seule fois.
      effect(() => {
        const quizzes = this.quizService.quizzes();

        if (this.formulaireCharge) {
          return;
        }

        const quiz = quizzes.find((q) => q.id === this.quizId);

        if (quiz) {
          this.chargerQuiz(quiz);
          this.formulaireCharge = true;
          this.quizIntrouvable.set(false);
        } else if (quizzes.length > 0 || Number.isNaN(this.quizId)) {
          this.quizIntrouvable.set(true);
        }
      });
    }
  }

  get questions(): FormArray {
    return this.form.controls.questions;
  }

  t(cle: string): string {
    return this.i18n.traduire(cle);
  }

  get lettres(): string[] {
    return this.t('creerQuiz.lettres').split(',');
  }

  creerQuestion() {
    return this.fb.group({
      enonce: this.fb.nonNullable.control('', texteObligatoire),

      explication: this.fb.nonNullable.control('', texteObligatoire),

      reponses: this.fb.array(
        Array.from(
          { length: NB_REPONSES },
          () => this.fb.nonNullable.control('', texteObligatoire)
        ),
        exactementNReponses(NB_REPONSES)
      ),

      bonneReponse: new FormControl<number | null>(
        null,
        Validators.required
      )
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
    return !!controle &&
      controle.invalid &&
      (controle.touched || controle.dirty);
  }

  ajouterQuestion(): void {
    this.questions.push(this.creerQuestion());
  }

  supprimerQuestion(index: number): void {
    if (this.questions.length > NB_QUESTIONS_MIN) {
      this.questions.removeAt(index);
    }
  }

  // Appelée à la soumission du formulaire (création OU modification)
  ajouterQuiz(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messageType = 'erreur';
      this.messageCle = 'creerQuiz.erreurFormulaire';
      return;
    }

    const valeur = this.form.getRawValue();

    const donnees: Omit<Quiz, 'id'> = {
      titre: valeur.titre.trim(),
      description: valeur.description.trim(),
      type: valeur.type,
      duree: Number(valeur.duree),
      publie: valeur.publie,

      questions: valeur.questions.map((question, indexQuestion) => ({
        id: indexQuestion + 1,
        enonce: question.enonce.trim(),
        explication: question.explication.trim(),

        reponses: question.reponses.map((texte, indexReponse) => ({
          id: indexReponse + 1,
          texte: texte.trim(),
          estCorrecte: indexReponse === question.bonneReponse
        }))
      }))
    };

    if (this.modeModification) {
      if (
        this.quizId === null ||
        !this.quizService.obtenirQuiz(this.quizId)
      ) {
        this.quizIntrouvable.set(true);
        return;
      }

      // L'identifiant du quiz est conservé par le service
      this.quizService.modifierQuiz(this.quizId, donnees);
      this.router.navigate(['/gestion-quiz']);
      return;
    }

    this.quizService.ajouterQuiz({
      id: this.quizService.genererIdQuiz(),
      ...donnees
    });

    this.reinitialiserFormulaire();

    this.messageType = 'succes';
    this.messageCle = 'creerQuiz.succes';
  }

  // Remplit le formulaire avec un quiz existant
  private chargerQuiz(quiz: Quiz): void {
    this.questions.clear();

    for (const question of quiz.questions) {
      const groupe = this.creerQuestion();
      const indexBonne = question.reponses.findIndex((r) => r.estCorrecte);

      groupe.patchValue({
        enonce: question.enonce,
        explication: question.explication ?? '',
        bonneReponse: indexBonne >= 0 ? indexBonne : null
      });

      groupe.controls.reponses.patchValue(
        question.reponses.map((r) => r.texte)
      );

      this.questions.push(groupe);
    }

    this.form.patchValue({
      titre: quiz.titre,
      description: quiz.description,
      type: quiz.type,
      duree: quiz.duree,
      publie: quiz.publie
    });

    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  private reinitialiserFormulaire(): void {
    this.questions.clear();

    for (let i = 0; i < NB_QUESTIONS_MIN; i++) {
      this.questions.push(this.creerQuestion());
    }

    this.form.reset({
      titre: '',
      description: '',
      type: 'TEST',
      duree: 30,
      publie: false
    });

    this.form.markAsPristine();
    this.form.markAsUntouched();
  }
}
import { Component, OnDestroy, computed, effect, inject, signal, untracked } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { QuizService } from '../../core/services/quiz';
import { Timer } from '../../core/services/timer';

/** Réponse donnée à une question (reponseId = null : temps écoulé). */
export interface ReponseDonnee {
  questionId: number;
  reponseId: number | null;
}

@Component({
  selector: 'app-passage-quiz',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './passage-quiz.html',
  styleUrl: './passage-quiz.scss'
})
export class PassageQuiz implements OnDestroy {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private quizService = inject(QuizService);
  timer = inject(Timer);

  private id = Number(this.route.snapshot.paramMap.get('id'));

  // computed : se met à jour quand le chargement HTTP des quiz se termine
  quiz = computed(() => this.quizService.quizzes().find(q => q.id === this.id) ?? null);

  indexQuestion = signal(0);
  reponseSelectionnee = signal<number | null>(null);
  score = signal(0);
  correctionVisible = signal(false);
  reponsesDonnees = signal<ReponseDonnee[]>([]);

  private demarre = signal(false);
  private termine = false;

  questionActuelle = computed(() => {
    return this.quiz()?.questions[this.indexQuestion()] ?? null;
  });

  nombreQuestions = computed(() => {
    return this.quiz()?.questions.length ?? 0;
  });

  nombreRepondues = computed(() =>
    this.reponsesDonnees().filter(r => r.reponseId !== null).length
  );

  // Une question expirée n'est plus « restante »
  nombreRestantes = computed(() => this.nombreQuestions() - this.reponsesDonnees().length);

  progression = computed(() => {
    if (this.nombreQuestions() === 0) return 0;

    return (this.reponsesDonnees().length / this.nombreQuestions()) * 100;
  });

  // Part du temps restant (0 à 100), pour l'anneau du chrono
  pourcentageTemps = computed(() => {
    const duree = this.quiz()?.tempsParQuestion ?? 0;
    return duree > 0 ? (this.timer.tempsRestant() / duree) * 100 : 0;
  });

  // État de chaque question, pour la liste de droite
  etapes = computed(() =>
    (this.quiz()?.questions ?? []).map((question, i) => {
      const donnee = this.reponsesDonnees()[i];

      if (!donnee) {
        return i === this.indexQuestion() ? 'actuelle' : 'attente';
      }
      if (donnee.reponseId === null) return 'expiree';

      const juste = question.reponses.some(r => r.id === donnee.reponseId && r.estCorrecte);
      return juste ? 'juste' : 'fausse';
    })
  );

  // Titre en deux couleurs, comme sur la page Historique
  titre = computed(() => {
    const [debut = '', ...suite] = (this.quiz()?.titre ?? '').split(' ');
    return { debut, fin: suite.join(' ') };
  });

  constructor() {
    // Démarre le quiz dès qu'il est disponible
    effect(() => {
      const quiz = this.quiz();

      if (!quiz) {
        // Liste chargée mais identifiant inconnu
        if (this.quizService.quizzes().length > 0) {
          this.router.navigate(['/catalogue']);
        }
        return;
      }

      untracked(() => {
        if (!this.demarre() && quiz.questions.length > 0) {
          this.timer.demarrer(quiz.tempsParQuestion);
          this.demarre.set(true);
        }
      });
    });

    // Détecte l'expiration du temps
    effect(() => {
      if (!this.demarre() || this.timer.tempsRestant() > 0) return;

      untracked(() => {
        if (!this.correctionVisible() && !this.termine) {
          this.valider(null);
        }
      });
    });
  }

  choisirReponse(index: number): void {
    if (this.correctionVisible() || this.timer.tempsRestant() === 0) return;
    if (!this.questionActuelle()?.reponses[index]) return;

    this.valider(index);
  }

  private valider(index: number | null): void {
    const question = this.questionActuelle();
    if (!question) return;

    const reponse = index === null ? null : question.reponses[index];

    this.reponseSelectionnee.set(index);
    this.correctionVisible.set(true);
    this.reponsesDonnees.update(liste => [
      ...liste,
      { questionId: question.id, reponseId: reponse?.id ?? null }
    ]);

    if (reponse?.estCorrecte) {
      this.score.update(score => score + 1);
    }

    // Pause plutôt qu'arreter() : le temps restant reste affiché
    this.timer.mettreEnPause();
  }

  questionSuivante(): void {
    // Impossible de sauter une question ou de terminer deux fois
    if (!this.correctionVisible() || this.termine) return;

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

  private terminerQuiz(): void {
    this.termine = true;
    this.timer.arreter();

    this.router.navigate(['/resultats'], {
      state: {
        quiz: this.quiz(),
        score: this.score(),
        totalQuestions: this.nombreQuestions(),
        reponsesSelectionnees: this.reponsesDonnees(),
        questionsNonRepondues: this.reponsesDonnees()
          .filter(r => r.reponseId === null)
          .map(r => r.questionId)
      }
    });
  }

  // Timer est partagé par toute l'application : on l'arrête en quittant la page
  ngOnDestroy(): void {
    this.timer.arreter();
  }
}


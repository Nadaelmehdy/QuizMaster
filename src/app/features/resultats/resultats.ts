import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Quiz } from '../../shared/models/quiz.model';

/* ------------------------------------------------------------------ */
/*  Contrat de données convenu avec Membre 3 (Passage du quiz)         */
/* ------------------------------------------------------------------ */

export interface DetailReponse {
  question: string;
  reponseChoisie: string;
  bonneReponse: string;
  correcte: boolean;
}

export interface ResultatsState {
  quiz: Quiz;
  score: number;
  totalQuestions: number;
  detailsReponses: DetailReponse[];
}

interface Appreciation {
  titre: string;
  message: string;
  niveau: 'excellent' | 'bon' | 'moyen' | 'faible';
}

/* ------------------------------------------------------------------ */
/*  Routes — à ajuster ici si elles diffèrent dans app.routes.ts       */
/* ------------------------------------------------------------------ */

const ROUTE_CATALOGUE = '/catalogue';
const ROUTE_PASSAGE = '/passage-quiz'; // → /passage-quiz/:id

/* ------------------------------------------------------------------ */
/*  Validation du state reçu                                           */
/* ------------------------------------------------------------------ */

function estDetailValide(d: unknown): d is DetailReponse {
  if (typeof d !== 'object' || d === null) return false;
  const x = d as Record<string, unknown>;
  return (
    typeof x['question'] === 'string' &&
    typeof x['reponseChoisie'] === 'string' &&
    typeof x['bonneReponse'] === 'string' &&
    typeof x['correcte'] === 'boolean'
  );
}

function estStateValide(s: unknown): s is ResultatsState {
  if (typeof s !== 'object' || s === null) return false;
  const x = s as Record<string, unknown>;

  const quiz = x['quiz'];
  const total = x['totalQuestions'];
  const score = x['score'];
  const details = x['detailsReponses'];

  return (
    typeof quiz === 'object' &&
    quiz !== null &&
    typeof total === 'number' &&
    Number.isInteger(total) &&
    total > 0 &&
    typeof score === 'number' &&
    Number.isInteger(score) &&
    score >= 0 &&
    score <= total &&
    Array.isArray(details) &&
    details.length > 0 &&
    details.every(estDetailValide)
  );
}

@Component({
  selector: 'app-resultats',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './resultats.html',
  styleUrl: './resultats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Resultats {
  private readonly router = inject(Router);

  readonly routeCatalogue = ROUTE_CATALOGUE;

  /** Données réelles reçues via history.state (null si absentes/invalides). */
  readonly donnees = signal<ResultatsState | null>(this.lireState());

  /* ----------------------------- Dérivés ---------------------------- */

  readonly quiz = computed(() => this.donnees()?.quiz ?? null);
  readonly titreQuiz = computed(() => this.quiz()?.titre ?? '');

  readonly score = computed(() => this.donnees()?.score ?? 0);
  readonly total = computed(() => this.donnees()?.totalQuestions ?? 0);
  readonly details = computed(() => this.donnees()?.detailsReponses ?? []);

  readonly pourcentage = computed(() => {
    const total = this.total();
    return total > 0 ? Math.round((this.score() / total) * 100) : 0;
  });

  readonly bonnesReponses = computed(
    () => this.details().filter((d) => d.correcte).length,
  );

  readonly mauvaisesReponses = computed(
    () => this.details().length - this.bonnesReponses(),
  );

  readonly appreciation = computed<Appreciation>(() => {
    const p = this.pourcentage();
    if (p >= 90) {
      return {
        niveau: 'excellent',
        titre: 'Performance remarquable',
        message: 'Quasi sans faute : vous maîtrisez parfaitement ce sujet !',
      };
    }
    if (p >= 70) {
      return {
        niveau: 'bon',
        titre: 'Très bon résultat',
        message: 'Belle performance, encore un petit effort pour atteindre l’excellence.',
      };
    }
    if (p >= 50) {
      return {
        niveau: 'moyen',
        titre: 'Bon début',
        message: 'Vous avez les bases. Rejouez le quiz pour consolider vos acquis.',
      };
    }
    return {
      niveau: 'faible',
      titre: 'Continuez à vous entraîner',
      message: 'Relisez les corrections ci-dessous et retentez votre chance.',
    };
  });

  /* Anneau SVG (rayon 52 → circonférence ≈ 326.73) */
  readonly circonference = 2 * Math.PI * 52;
  readonly decalageAnneau = computed(
    () => this.circonference * (1 - this.pourcentage() / 100),
  );

  /* ---------------------------- Actions ----------------------------- */

  rejouer(): void {
    const quiz = this.quiz() as (Quiz & { id?: string | number }) | null;
    if (quiz?.id === undefined || quiz.id === null) {
      this.router.navigate([ROUTE_CATALOGUE]);
      return;
    }
    this.router.navigate([ROUTE_PASSAGE, quiz.id]);
  }

  trackIndex(index: number): number {
    return index;
  }

  /* ---------------------------- Interne ----------------------------- */

  private lireState(): ResultatsState | null {
    const nav = this.router.getCurrentNavigation();
    const state: unknown = nav?.extras.state ?? history.state;
    return estStateValide(state) ? state : null;
  }
}
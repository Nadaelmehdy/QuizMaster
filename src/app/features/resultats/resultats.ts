
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { Router } from '@angular/router';

interface Resultat {
  id: number;
  quizId: number;
  quizTitre: string;
  score: number;
  totalQuestions: number;
  pourcentage: number;
  date: string;
  reponsesCorrectes: number;
  reponsesIncorrectes: number;
}

const STORAGE_KEY = 'quizmaster_historique';
const ROUTE_CATALOGUE = '/catalogue';
const ROUTE_HISTORIQUE = '/historique';
const CIRCONFERENCE = 326.73;

@Component({
  selector: 'app-resultats',
  templateUrl: './resultats.html',
  styleUrl: './resultats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Resultats {
  readonly resultat = signal<Resultat | null>(null);
  readonly circonference = CIRCONFERENCE;

  readonly niveau = computed<'excellent' | 'moyen' | 'faible'>(() => {
    const p = this.resultat()?.pourcentage ?? 0;
    if (p >= 70) return 'excellent';
    if (p >= 50) return 'moyen';
    return 'faible';
  });

  readonly reussi = computed(() => (this.resultat()?.pourcentage ?? 0) >= 50);

  readonly titreMessage = computed(() => {
    switch (this.niveau()) {
      case 'excellent': return 'Félicitations !';
      case 'moyen': return 'Bien joué !';
      default: return 'Courage !';
    }
  });

  readonly sousTitre = computed(() => {
    switch (this.niveau()) {
      case 'excellent':
        return 'Tu as terminé le quiz avec brio. Continue comme ça, tu maîtrises ce sujet !';
      case 'moyen':
        return 'Tu as terminé le quiz. Encore un petit effort pour atteindre l’excellence.';
      default:
        return 'Tu as terminé le quiz. Révise un peu et retente ta chance, tu vas y arriver.';
    }
  });

  readonly verdict = computed(() =>
    this.reussi() ? 'Tu as réussi le quiz.' : 'Tu n’as pas encore réussi le quiz.'
  );

  readonly decalage = computed(() => {
    const p = Math.min(100, Math.max(0, this.resultat()?.pourcentage ?? 0));
    return CIRCONFERENCE * (1 - p / 100);
  });

  readonly dateFormatee = computed(() => {
    const r = this.resultat();
    if (!r) return '';
    const d = new Date(r.date);
    if (isNaN(d.getTime())) return r.date;

    return `${d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })} à ${d.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  });

  constructor(private readonly router: Router) {
    this.charger();
  }

  decouvrirLesQuiz(): void {
    this.router.navigate([ROUTE_CATALOGUE]);
  }

  voirHistorique(): void {
    this.router.navigate([ROUTE_HISTORIQUE]);
  }

  private charger(): void {
    // 1. Lire le résultat envoyé par PassageQuiz
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras.state ?? history.state;

    if (
      state?.['quiz'] &&
      typeof state['score'] === 'number' &&
      typeof state['totalQuestions'] === 'number' &&
      state['totalQuestions'] > 0
    ) {
      const quiz = state['quiz'];

      const resultat: Resultat = {
        id: Date.now(),
        quizId: quiz.id,
        quizTitre: quiz.titre,
        score: state['score'],
        totalQuestions: state['totalQuestions'],
        pourcentage: Math.round(
          (state['score'] / state['totalQuestions']) * 100
        ),
        date: new Date().toISOString(),
        reponsesCorrectes: state['score'],
        reponsesIncorrectes: state['totalQuestions'] - state['score'],
      };

      this.resultat.set(resultat);
      return;
    }

    // 2. Sinon, lire le dernier résultat du LocalStorage
    try {
      const brut = localStorage.getItem(STORAGE_KEY);
      if (!brut) return;

      const donnees: unknown = JSON.parse(brut);
      if (!Array.isArray(donnees)) return;

      const valides = donnees.filter((e) => this.estValide(e)) as Resultat[];

      const derniere = [...valides].sort(
        (a, b) =>
          this.horodatage(b) - this.horodatage(a) || b.id - a.id
      )[0];

      this.resultat.set(derniere ?? null);
    } catch (error) {
      console.error('Erreur chargement résultat :', error);
      this.resultat.set(null);
    }
  }

  private horodatage(r: Resultat): number {
    const t = new Date(r.date).getTime();
    return isNaN(t) ? 0 : t;
  }

  private estValide(element: unknown): element is Resultat {
    if (typeof element !== 'object' || element === null) return false;
    const r = element as Record<string, unknown>;

    return (
      typeof r['id'] === 'number' &&
      typeof r['quizId'] === 'number' &&
      typeof r['quizTitre'] === 'string' &&
      typeof r['score'] === 'number' &&
      typeof r['totalQuestions'] === 'number' &&
      typeof r['pourcentage'] === 'number' &&
      typeof r['date'] === 'string' &&
      typeof r['reponsesCorrectes'] === 'number' &&
      typeof r['reponsesIncorrectes'] === 'number'
    );
  }
}

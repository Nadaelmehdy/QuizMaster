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
const MAX_PARTIES = 10;

// ⚠️ Vérifie cette route dans app.routes.ts
const ROUTE_CATALOGUE = '/catalogue';

@Component({
  selector: 'app-historique',
  templateUrl: './historique.html',
  styleUrl: './historique.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Historique {
  readonly resultats = signal<Resultat[]>([]);
  readonly donneesInvalides = signal(false);

  readonly nombreParties = computed(() => this.resultats().length);

  readonly moyenne = computed(() => {
    const liste = this.resultats();
    if (liste.length === 0) return 0;
    const somme = liste.reduce((total, r) => total + r.pourcentage, 0);
    return Math.round(somme / liste.length);
  });

  readonly meilleurPourcentage = computed(() => {
    const liste = this.resultats();
    return liste.length === 0 ? 0 : Math.max(...liste.map((r) => r.pourcentage));
  });

  constructor(private readonly router: Router) {
    this.charger();
  }

  /** Relit le localStorage (bouton Actualiser). */
  actualiser(): void {
    this.charger();
  }

  jouerUnQuiz(): void {
    this.router.navigate([ROUTE_CATALOGUE]);
  }

  retourCatalogue(): void {
    this.router.navigate([ROUTE_CATALOGUE]);
  }

  niveau(pourcentage: number): 'excellent' | 'moyen' | 'faible' {
    if (pourcentage >= 70) return 'excellent';
    if (pourcentage >= 50) return 'moyen';
    return 'faible';
  }

  formaterDate(date: string): string {
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    const jour = d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    const heure = d.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${jour} à ${heure}`;
  }

  suivi(_index: number, r: Resultat): number {
    return r.id;
  }

  private charger(): void {
    this.donneesInvalides.set(false);

    try {
      const brut = localStorage.getItem(STORAGE_KEY);

      if (brut === null || brut.trim() === '') {
        this.resultats.set([]);
        return;
      }

      const donnees: unknown = JSON.parse(brut);

      if (!Array.isArray(donnees)) {
        this.resultats.set([]);
        this.donneesInvalides.set(true);
        return;
      }

      const valides = donnees.filter((element) => this.estValide(element)) as Resultat[];

      // Les plus récentes d'abord, puis on garde les 10 dernières.
      // Le tableau stocké n'est jamais modifié.
      const recentes = [...valides]
        .sort((a, b) => this.horodatage(b) - this.horodatage(a) || b.id - a.id)
        .slice(0, MAX_PARTIES);

      this.resultats.set(recentes);

      if (donnees.length > 0 && valides.length === 0) {
        this.donneesInvalides.set(true);
      }
    } catch {
      this.resultats.set([]);
      this.donneesInvalides.set(true);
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
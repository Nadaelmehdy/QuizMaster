import { ChangeDetectionStrategy, Component, OnInit, computed, signal } from '@angular/core';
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

// ⚠️ Vérifie ces routes dans app.routes.ts
const ROUTE_CATALOGUE = '/catalogue';
const ROUTE_HISTORIQUE = '/historique';

// Circonférence de l'anneau SVG (rayon 52) : 2 × π × 52
const CIRCONFERENCE = 326.73;

@Component({
  selector: 'app-resultats',
  templateUrl: './resultats.html',
  styleUrl: './resultats.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Resultats implements OnInit {
  readonly resultat = signal<Resultat | null>(null);

  readonly circonference = CIRCONFERENCE;

  readonly niveau = computed<'excellent' | 'moyen' | 'faible'>(() => {
    const p = this.resultat()?.pourcentage ?? 0;
    if (p >= 70) return 'excellent';
    if (p >= 50) return 'moyen';
    return 'faible';
  });

  /** Le quiz est considéré comme réussi à partir de 50 %. */
  readonly reussi = computed(() => (this.resultat()?.pourcentage ?? 0) >= 50);

  readonly titreMessage = computed(() => {
    switch (this.niveau()) {
      case 'excellent':
        return 'Félicitations !';
      case 'moyen':
        return 'Bien joué !';
      default:
        return 'Courage !';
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
    this.reussi() ? 'Tu as réussi le quiz.' : 'Tu n’as pas encore réussi le quiz.',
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
  });

  constructor(private readonly router: Router) {}

  ngOnInit(): void {
    // 1) Quiz qui vient d'être terminé : l'état envoyé par passage-quiz
    const etat: unknown = typeof history !== 'undefined' ? history.state : null;
    const nouvelle = this.depuisEtat(etat);

    if (nouvelle) {
      this.resultat.set(this.enregistrer(nouvelle));
      return;
    }

    // 2) Sinon (page rechargée ou ouverte directement) : la dernière partie enregistrée
    this.resultat.set(this.derniereEnregistree());
  }

  decouvrirLesQuiz(): void {
    this.router.navigate([ROUTE_CATALOGUE]);
  }

  voirHistorique(): void {
    this.router.navigate([ROUTE_HISTORIQUE]);
  }

  /** Construit un Resultat à partir de l'état envoyé par passage-quiz. */
  private depuisEtat(etat: unknown): Resultat | null {
    if (typeof etat !== 'object' || etat === null) return null;
    const e = etat as Record<string, unknown>;

    // Page rechargée : la partie a déjà été enregistrée, on ne la recrée pas
    if (typeof e['resultatId'] === 'number') return null;

    const quiz = e['quiz'];
    if (typeof quiz !== 'object' || quiz === null) return null;
    const q = quiz as Record<string, unknown>;

    if (
      typeof q['id'] !== 'number' ||
      typeof q['titre'] !== 'string' ||
      typeof e['score'] !== 'number' ||
      typeof e['totalQuestions'] !== 'number' ||
      e['totalQuestions'] <= 0
    ) {
      return null;
    }

    const score = e['score'];
    const total = e['totalQuestions'];

    return {
      id: Date.now(),
      quizId: q['id'],
      quizTitre: q['titre'],
      score,
      totalQuestions: total,
      pourcentage: Math.round((score / total) * 100),
      date: new Date().toISOString(),
      reponsesCorrectes: score,
      // Inclut les questions dont le temps est écoulé
      reponsesIncorrectes: total - score,
    };
  }

  /** Ajoute la partie à l'historique existant sans rien effacer. */
  private enregistrer(nouvelle: Resultat): Resultat {
    try {
      const liste = this.lireHistorique();
      liste.push(nouvelle);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(liste));

      // Mémorise l'identifiant : un rechargement (F5) n'enregistrera pas la partie deux fois
      history.replaceState({ ...history.state, resultatId: nouvelle.id }, '');
    } catch {
      // Stockage indisponible : on affiche quand même le résultat
    }
    return nouvelle;
  }

  private derniereEnregistree(): Resultat | null {
    const valides = this.lireHistorique();

    // La partie la plus récente. Le localStorage n'est jamais modifié ici.
    const derniere = [...valides].sort(
      (a, b) => this.horodatage(b) - this.horodatage(a) || b.id - a.id,
    )[0];

    return derniere ?? null;
  }

  /** Lit l'historique et ne garde que les entrées conformes au modèle Resultat. */
  private lireHistorique(): Resultat[] {
    try {
      const brut = localStorage.getItem(STORAGE_KEY);
      if (!brut) return [];

      const donnees: unknown = JSON.parse(brut);
      if (!Array.isArray(donnees)) return [];

      return donnees.filter((e) => this.estValide(e)) as Resultat[];
    } catch {
      return [];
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
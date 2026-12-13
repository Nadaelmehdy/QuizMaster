import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Resultat } from '../../shared/models/resultat.model';

const CLE_HISTORIQUE = 'quizmaster_historique';
const CLE_ETUDIANTS = 'quizmaster_etudiants';

interface LigneResultat {
  etudiant: string;
  quizTitre: string;
  score: number;
  totalQuestions: number;
  pourcentage: number;
  correctes: number;
  incorrectes: number;
  date: string;
}

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
  return typeof valeur === 'object' && valeur !== null;
}

function lireListe(cle: string): unknown[] {
  try {
    const brut = localStorage.getItem(cle);
    const valeur: unknown = brut ? JSON.parse(brut) : [];
    return Array.isArray(valeur) ? valeur : [];
  } catch {
    return [];
  }
}

function formaterDate(date: string | undefined): string {
  if (!date) {
    return '—';
  }

  const d = new Date(date);
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
}

@Component({
  selector: 'app-resultats-professeur',
  imports: [RouterLink],
  templateUrl: './resultats-professeur.html',
  styleUrl: './resultats-professeur.scss'
})
export class ResultatsProfesseur {
  readonly recherche = signal('');
  private readonly lignes = signal<LigneResultat[]>(this.charger());

  readonly lignesFiltrees = computed(() => {
    const terme = this.recherche().trim().toLowerCase();

    if (!terme) {
      return this.lignes();
    }

    return this.lignes().filter(
      (l) =>
        l.etudiant.toLowerCase().includes(terme) ||
        l.quizTitre.toLowerCase().includes(terme)
    );
  });

  readonly nombrePassages = computed(() => this.lignesFiltrees().length);

  readonly moyenne = computed(() => {
    const liste = this.lignesFiltrees();

    if (liste.length === 0) {
      return 0;
    }

    const somme = liste.reduce((total, l) => total + l.pourcentage, 0);
    return Math.round(somme / liste.length);
  });

  actualiser(): void {
    this.lignes.set(this.charger());
  }

  changerRecherche(evenement: Event): void {
    this.recherche.set((evenement.target as HTMLInputElement).value);
  }

  private charger(): LigneResultat[] {
    // Noms des étudiants (lecture seule) : id -> nom
    const noms = new Map<string, string>();

    for (const e of lireListe(CLE_ETUDIANTS)) {
      if (estObjet(e) && e['id'] !== undefined && typeof e['nom'] === 'string') {
        noms.set(String(e['id']), e['nom']);
      }
    }

    const lignes: LigneResultat[] = [];

    for (const brut of lireListe(CLE_HISTORIQUE)) {
      if (!estObjet(brut)) {
        continue;
      }

      const r = brut as Partial<Resultat>;
      const id = r.etudiantId !== undefined ? String(r.etudiantId) : '';

      lignes.push({
        etudiant: noms.get(id) ?? (id || '—'),
        quizTitre: r.quizTitre ?? '—',
        score: r.score ?? 0,
        totalQuestions: r.totalQuestions ?? 0,
        pourcentage: r.pourcentage ?? 0,
        correctes: r.reponsesCorrectes ?? 0,
        incorrectes: r.reponsesIncorrectes ?? 0,
        date: formaterDate(r.date)
      });
    }

    return lignes.reverse();
  }
}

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

function estResultatValide(element: unknown): element is Resultat {
  if (!estObjet(element)) return false;

  return (
    typeof element['id'] === 'number' &&
    typeof element['quizId'] === 'number' &&
    typeof element['quizTitre'] === 'string' &&
    typeof element['etudiantId'] === 'string' &&
    typeof element['score'] === 'number' &&
    typeof element['totalQuestions'] === 'number' &&
    typeof element['pourcentage'] === 'number' &&
    typeof element['date'] === 'string' &&
    typeof element['reponsesCorrectes'] === 'number' &&
    typeof element['reponsesIncorrectes'] === 'number'
  );
}

function formaterDate(date: string): string {
  const d = new Date(date);

  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleString('fr-FR', {
        dateStyle: 'short',
        timeStyle: 'short'
      });
}

@Component({
  selector: 'app-resultats-professeur',
  standalone: true,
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
      ligne =>
        ligne.etudiant.toLowerCase().includes(terme) ||
        ligne.quizTitre.toLowerCase().includes(terme)
    );
  });

  readonly nombrePassages = computed(
    () => this.lignesFiltrees().length
  );

  readonly moyenne = computed(() => {
    const liste = this.lignesFiltrees();

    if (liste.length === 0) return 0;

    const somme = liste.reduce(
      (total, ligne) => total + ligne.pourcentage,
      0
    );

    return Math.round(somme / liste.length);
  });

  actualiser(): void {
    this.lignes.set(this.charger());
  }

  changerRecherche(evenement: Event): void {
    const cible = evenement.target;

    if (cible instanceof HTMLInputElement) {
      this.recherche.set(cible.value);
    }
  }

  private charger(): LigneResultat[] {
    const noms = new Map<string, string>();

    for (const etudiant of lireListe(CLE_ETUDIANTS)) {
      if (
        estObjet(etudiant) &&
        etudiant['id'] !== undefined &&
        typeof etudiant['nom'] === 'string'
      ) {
        noms.set(String(etudiant['id']), etudiant['nom']);
      }
    }

    const lignes: LigneResultat[] = [];

    for (const brut of lireListe(CLE_HISTORIQUE)) {
      if (!estResultatValide(brut)) {
        continue;
      }

      lignes.push({
        etudiant: noms.get(brut.etudiantId) ?? brut.etudiantId,
        quizTitre: brut.quizTitre,
        score: brut.score,
        totalQuestions: brut.totalQuestions,
        pourcentage: brut.pourcentage,
        correctes: brut.reponsesCorrectes,
        incorrectes: brut.reponsesIncorrectes,
        date: formaterDate(brut.date)
      });
    }

    return lignes.reverse();
  }
}

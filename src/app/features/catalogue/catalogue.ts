import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuizService } from '../../core/services/quiz';
import { CarteQuiz } from '../../shared/components/carte-quiz/carte-quiz';

const TOUTES = 'Toutes';
const TOUS_NIVEAUX = 'Tous les niveaux';

/** Recherche insensible à la casse et aux accents. */
const normaliser = (texte: string): string =>
  texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

@Component({
  selector: 'app-catalogue',
  standalone: true,
  imports: [RouterLink, CarteQuiz],
  templateUrl: './catalogue.html',
  styleUrl: './catalogue.scss',
})
export class Catalogue {
  private quizService = inject(QuizService);

  quizzes = this.quizService.quizzes;

  recherche = signal('');
  categorieSelectionnee = signal(TOUTES);
  niveauSelectionne = signal(TOUS_NIVEAUX);

  readonly niveaux = [TOUS_NIVEAUX, 'Facile', 'Moyen', 'Difficile'];

  categories = computed(() => [TOUTES, ...new Set(this.quizzes().map((quiz) => quiz.categorie))]);

  quizzesFiltres = computed(() => {
    const terme = normaliser(this.recherche());

    return this.quizzes().filter((quiz) => {
      const correspondRecherche =
        !terme || normaliser(`${quiz.titre} ${quiz.description} ${quiz.categorie}`).includes(terme);
      const correspondCategorie =
        this.categorieSelectionnee() === TOUTES || quiz.categorie === this.categorieSelectionnee();
      const correspondNiveau =
        this.niveauSelectionne() === TOUS_NIVEAUX || quiz.difficulte === this.niveauSelectionne();

      return correspondRecherche && correspondCategorie && correspondNiveau;
    });
  });

  filtresActifs = computed(
    () =>
      this.recherche().trim() !== '' ||
      this.categorieSelectionnee() !== TOUTES ||
      this.niveauSelectionne() !== TOUS_NIVEAUX,
  );

  changerRecherche(valeur: string): void {
    this.recherche.set(valeur);
  }

  changerCategorie(categorie: string): void {
    this.categorieSelectionnee.set(categorie);
  }

  changerNiveau(niveau: string): void {
    this.niveauSelectionne.set(niveau);
  }

  reinitialiser(): void {
    this.recherche.set('');
    this.categorieSelectionnee.set(TOUTES);
    this.niveauSelectionne.set(TOUS_NIVEAUX);
  }
}

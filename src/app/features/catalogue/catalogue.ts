
import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuizService } from '../../core/services/quiz';

@Component({
  selector: 'app-catalogue',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './catalogue.html',
  styleUrl: './catalogue.scss'
})
export class Catalogue {

  private quizService = inject(QuizService);

  quizzes = this.quizService.quizzes;

  recherche = signal('');

  categorieSelectionnee = signal('Toutes');

  categories = computed(() => [
    'Toutes',
    ...new Set(this.quizzes().map(quiz => quiz.categorie))
  ]);

  quizzesFiltres = computed(() => {
    return this.quizzes().filter(quiz => {
      const correspondRecherche =
        quiz.titre.toLowerCase().includes(this.recherche().toLowerCase());

      const correspondCategorie =
        this.categorieSelectionnee() === 'Toutes' ||
        quiz.categorie === this.categorieSelectionnee();

      return correspondRecherche && correspondCategorie;
    });
  });

  changerRecherche(valeur: string): void {
    this.recherche.set(valeur);
  }

  changerCategorie(categorie: string): void {
    this.categorieSelectionnee.set(categorie);
  }
}

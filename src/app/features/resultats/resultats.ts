
import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import type { Quiz } from '../../shared/models/quiz.model';
import type { Resultat } from '../../shared/models/resultat.model';
import type { EntreeClassement } from '../../shared/models/classement.model';

@Component({
  selector: 'app-resultats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './resultats.html',
  styleUrl: './resultats.scss'
})
export class Resultats {

  private router = inject(Router);

  quiz = signal<Quiz | null>(null);
  score = signal(0);
  totalQuestions = signal(0);

  pourcentage = computed(() => {
    if (this.totalQuestions() === 0) return 0;

    return Math.round(
      (this.score() / this.totalQuestions()) * 100
    );
  });

  constructor() {
    const resultat = history.state;

    if (!resultat.quiz) {
      this.router.navigate(['/catalogue']);
      return;
    }

    this.quiz.set(resultat.quiz);
    this.score.set(resultat.score ?? 0);
    this.totalQuestions.set(resultat.totalQuestions ?? 0);

    this.sauvegarderResultat();
    this.sauvegarderClassement();
  }

  sauvegarderResultat(): void {
    const quizActuel = this.quiz();

    if (!quizActuel) return;

    const nouveauResultat: Resultat = {
      id: Date.now(),
      quizId: quizActuel.id,
      quizTitre: quizActuel.titre,
      score: this.score(),
      totalQuestions: this.totalQuestions(),
      pourcentage: this.pourcentage(),
      date: new Date().toISOString(),
      reponsesCorrectes: this.score(),
      reponsesIncorrectes: this.totalQuestions() - this.score()
    };

    let historique: Resultat[] = [];

    try {
      historique = JSON.parse(
        localStorage.getItem('quizmaster_historique') || '[]'
      );
    } catch {
      historique = [];
    }

    historique.unshift(nouveauResultat);

    localStorage.setItem(
      'quizmaster_historique',
      JSON.stringify(historique.slice(0, 10))
    );
  }

  sauvegarderClassement(): void {
    const quizActuel = this.quiz();

    if (!quizActuel) return;

    const cle = `quizmaster_classement_${quizActuel.id}`;

    const nouvelleEntree: EntreeClassement = {
      id: Date.now(),
      quizId: quizActuel.id,
      pseudo: 'Joueur',
      score: this.score(),
      date: new Date().toISOString()
    };

    let classement: EntreeClassement[] = [];

    try {
      classement = JSON.parse(
        localStorage.getItem(cle) || '[]'
      );
    } catch {
      classement = [];
    }

    classement.push(nouvelleEntree);

    classement.sort((a, b) => b.score - a.score);

    localStorage.setItem(
      cle,
      JSON.stringify(classement.slice(0, 5))
    );
  }

  rejouer(): void {
    const id = this.quiz()?.id;

    if (id !== undefined) {
      this.router.navigate(['/passage-quiz', id]);
    }
  }

  retournerCatalogue(): void {
    this.router.navigate(['/catalogue']);
  }
}

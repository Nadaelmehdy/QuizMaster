
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import type { Resultat } from '../../shared/models/resultat.model';

@Component({
  selector: 'app-historique',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './historique.html',
  styleUrl: './historique.scss'
})
export class Historique {

  historique = signal<Resultat[]>([]);

  constructor() {
    this.chargerHistorique();
  }

  chargerHistorique(): void {
    const donnees = localStorage.getItem('quizmaster_historique');

    if (donnees) {
      try {
        const resultats: Resultat[] = JSON.parse(donnees);
        this.historique.set(resultats.slice(0, 10));
      } catch {
        this.historique.set([]);
      }
    }
  }

  supprimerHistorique(): void {
    localStorage.removeItem('quizmaster_historique');
    this.historique.set([]);
  }
}

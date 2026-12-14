
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';

/** PAGE TEMPORAIRE — à remplacer par l'espace étudiant réel du groupe. */
@Component({
  selector: 'app-espace-etudiant',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="qm-page">
      <div class="qm-conteneur">
        <span class="qm-badge">Espace étudiant</span>

        <h1 class="qm-titre">
          Bonjour,
          <span class="qm-accent">
            {{ auth.utilisateur()?.nom }}
          </span>
        </h1>

        <p class="qm-sous-titre">
          Page temporaire : l'espace étudiant sera développé par le groupe.
        </p>

        <div style="display:flex;gap:14px;flex-wrap:wrap">
          <a class="qm-btn qm-btn--primaire" routerLink="/catalogue">
            Voir les quiz
          </a>

          <a class="qm-btn qm-btn--secondaire" routerLink="/historique">
            Mon historique
          </a>

          <button
            type="button"
            class="qm-btn qm-btn--secondaire"
            (click)="deconnexion()"
          >
            Se déconnecter
          </button>
        </div>
      </div>
    </main>
  `,
})
export class EspaceEtudiant {
  auth = inject(AuthService);
  private router = inject(Router);

  deconnexion(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login-etudiant');
  }
}

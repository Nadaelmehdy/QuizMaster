
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { AuthService } from '../../../core/services/auth';

function pasVide(
  control: AbstractControl
): ValidationErrors | null {
  return typeof control.value === 'string' &&
    control.value.trim() === ''
      ? { required: true }
      : null;
}

@Component({
  selector: 'app-professor-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './professor-login.html',
  styleUrl: './professor-login.scss',
})
export class ProfessorLogin {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  formulaire = this.fb.nonNullable.group({
    email: ['', [Validators.required, pasVide, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(6)]],
  });

  chargement = signal(false);
  erreur = signal<string | null>(null);
  tentative = signal(false);
  motDePasseVisible = signal(false);

  constructor() {
    if (this.auth.hasRole('PROFESSOR')) {
      this.router.navigateByUrl(this.destination());
    }
  }

  basculerVisibilite(): void {
    this.motDePasseVisible.update((v) => !v);
  }

  afficherErreur(
    champ: 'email' | 'motDePasse'
  ): string | null {
    const c = this.formulaire.controls[champ];

    if (!c.invalid || !(c.touched || this.tentative())) {
      return null;
    }

    if (c.hasError('required')) {
      return champ === 'email'
        ? "L'email est obligatoire."
        : 'Le mot de passe est obligatoire.';
    }

    if (c.hasError('email')) {
      return "Format d'email invalide.";
    }

    if (c.hasError('minlength')) {
      return 'Le mot de passe doit contenir au moins 6 caractères.';
    }

    return null;
  }

  async soumettre(): Promise<void> {
    this.tentative.set(true);
    this.erreur.set(null);

    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    this.chargement.set(true);

    const { email, motDePasse } =
      this.formulaire.getRawValue();

    const resultat = await this.auth.loginProfesseur(
      email,
      motDePasse
    );

    this.chargement.set(false);

    if (resultat.succes) {
      this.router.navigateByUrl(this.destination());
    } else {
      this.erreur.set(resultat.message);
    }
  }

  private destination(): string {
    const retour =
      this.route.snapshot.queryParamMap.get('returnUrl');

    return retour &&
      retour.startsWith('/') &&
      !retour.startsWith('//')
        ? retour
        : '/espace-professeur';
  }
}


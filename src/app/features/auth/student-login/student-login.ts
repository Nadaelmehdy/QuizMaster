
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
  selector: 'app-student-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-login.html',
  styleUrl: './student-login.scss',
})
export class StudentLogin {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  formulaire = this.fb.nonNullable.group({
    email: ['', [Validators.required, pasVide, Validators.email]],
    apogee: ['', [Validators.required, pasVide]],
  });

  chargement = signal(false);
  erreur = signal<string | null>(null);
  tentative = signal(false);

  constructor() {
    if (this.auth.hasRole('STUDENT')) {
      this.router.navigateByUrl(this.destination());
    }
  }

  afficherErreur(
    champ: 'email' | 'apogee'
  ): string | null {
    const c = this.formulaire.controls[champ];

    if (!c.invalid || !(c.touched || this.tentative())) {
      return null;
    }

    if (c.hasError('required')) {
      return champ === 'email'
        ? "L'email est obligatoire."
        : 'Le numéro Apogée est obligatoire.';
    }

    if (c.hasError('email')) {
      return "Format d'email invalide (exemple : nom@etu.uae.ac.ma).";
    }

    return null;
  }

  soumettre(): void {
    this.tentative.set(true);
    this.erreur.set(null);

    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }

    this.chargement.set(true);

    const { email, apogee } = this.formulaire.getRawValue();

    const resultat = this.auth.loginEtudiant(email, apogee);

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
        : '/espace-etudiant';
  }
}


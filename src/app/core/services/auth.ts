
import { Injectable, computed, signal } from '@angular/core';
import type { User } from '../../shared/models/user.model';
import type { Student } from '../../shared/models/student.model';
import { COMPTES_PROFESSEURS_DEMO } from '../config/professeurs-demo';

export type Role = User['role'];

export const CLE_ETUDIANTS = 'quizmaster_etudiants';
export const CLE_UTILISATEUR = 'quizmaster_user';

export const ANNEE_UNIVERSITAIRE = '2026-2027';

export const ROUTE_LOGIN_ETUDIANT = '/login-etudiant';
export const ROUTE_LOGIN_PROFESSEUR = '/login-professeur';
export const ROUTE_ESPACE_ETUDIANT = '/espace-etudiant';
export const ROUTE_ESPACE_PROFESSEUR = '/espace-professeur';

export type StatutInscription =
  | 'VALIDE'
  | 'REFUSE'
  | 'NON_VERIFIABLE';

export type ResultatConnexion =
  | { succes: true; user: User; inscription?: StatutInscription }
  | { succes: false; message: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private utilisateurSignal = signal<User | null>(this.lireSession());

  readonly utilisateur = this.utilisateurSignal.asReadonly();
  readonly estConnecte = computed(() => this.utilisateurSignal() !== null);
  readonly role = computed(() => this.utilisateurSignal()?.role ?? null);

  // -------------------------- Étudiant

  loginEtudiant(email: string, apogee: string): ResultatConnexion {
    const emailNorm = email.trim().toLowerCase();
    const apogeeNorm = apogee.trim();

    const etudiants = this.lireEtudiants();

    if (etudiants.length === 0) {
      return {
        succes: false,
        message: "Aucun étudiant n'est enregistré pour le moment. Contactez votre professeur.",
      };
    }

    const etudiant = etudiants.find(
      (e) =>
        e.email.trim().toLowerCase() === emailNorm &&
        e.apogee.trim() === apogeeNorm
    );

    if (!etudiant) {
      return {
        succes: false,
        message: 'Email ou numéro Apogée incorrect.',
      };
    }

    const inscription = this.verifierInscriptionAcademique(etudiant);

    if (inscription === 'REFUSE') {
      return {
        succes: false,
        message: `Aucune inscription n'a été trouvée pour l'année universitaire ${ANNEE_UNIVERSITAIRE}.`,
      };
    }

    const user: User = {
      id: etudiant.id,
      nom: etudiant.nom,
      email: etudiant.email,
      role: 'STUDENT',
    };

    this.ouvrirSession(user);

    return { succes: true, user, inscription };
  }

  /**
   * La vérification réelle de l'année universitaire
   * nécessite une source de données académique fiable.
   */
  verifierInscriptionAcademique(_etudiant: Student): StatutInscription {
    return 'NON_VERIFIABLE';
  }

  // -------------------------- Professeur

  async loginProfesseur(
    email: string,
    motDePasse: string
  ): Promise<ResultatConnexion> {
    try {
      const user = await this.verifierIdentifiantsProfesseur(
        email.trim().toLowerCase(),
        motDePasse
      );

      if (!user) {
        return {
          succes: false,
          message: 'Email ou mot de passe incorrect.',
        };
      }

      this.ouvrirSession(user);

      return { succes: true, user };
    } catch {
      return {
        succes: false,
        message: 'Connexion impossible : le navigateur ne permet pas la vérification sécurisée du mot de passe.',
      };
    }
  }

  private async verifierIdentifiantsProfesseur(
    email: string,
    motDePasse: string
  ): Promise<User | null> {
    const compte = COMPTES_PROFESSEURS_DEMO.find(
      (c) => c.email.toLowerCase() === email
    );

    const empreinte = await this.sha256(
      `${compte?.sel ?? ''}:${motDePasse}`
    );

    if (!compte || empreinte !== compte.empreinteMotDePasse) {
      return null;
    }

    return {
      id: compte.id,
      nom: compte.nom,
      email: compte.email,
      role: 'PROFESSOR',
    };
  }

  private async sha256(texte: string): Promise<string> {
    const octets = new TextEncoder().encode(texte);
    const hash = await crypto.subtle.digest('SHA-256', octets);

    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  // -------------------------- Session

  logout(): void {
    localStorage.removeItem(CLE_UTILISATEUR);
    this.utilisateurSignal.set(null);
  }

  getUtilisateur(): User | null {
    return this.utilisateurSignal();
  }

  isLoggedIn(): boolean {
    return this.utilisateurSignal() !== null;
  }

  hasRole(...roles: Role[]): boolean {
    const role = this.utilisateurSignal()?.role;

    return role !== undefined && roles.includes(role);
  }

  espaceDuRole(role: Role): string {
    return role === 'PROFESSOR'
      ? ROUTE_ESPACE_PROFESSEUR
      : ROUTE_ESPACE_ETUDIANT;
  }

  private ouvrirSession(user: User): void {
    localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(user));
    this.utilisateurSignal.set(user);
  }

  private lireSession(): User | null {
    try {
      const brut = localStorage.getItem(CLE_UTILISATEUR);

      if (!brut) return null;

      const u = JSON.parse(brut);

      const valide =
        u &&
        typeof u.id === 'string' &&
        typeof u.nom === 'string' &&
        typeof u.email === 'string' &&
        (u.role === 'STUDENT' || u.role === 'PROFESSOR');

      return valide ? (u as User) : null;
    } catch {
      return null;
    }
  }

  private lireEtudiants(): Student[] {
    try {
      const brut = localStorage.getItem(CLE_ETUDIANTS);

      if (!brut) return [];

      const liste = JSON.parse(brut);

      if (!Array.isArray(liste)) return [];

      return liste
        .filter(
          (e) =>
            e &&
            typeof e.email === 'string' &&
            e.apogee !== undefined &&
            e.apogee !== null
        )
        .map((e) => ({
          ...e,
          apogee: String(e.apogee),
        }) as Student);
    } catch {
      return [];
    }
  }
}


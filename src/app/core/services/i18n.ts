
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export type Langue = 'fr' | 'ar' | 'en';

@Injectable({
  providedIn: 'root'
})
export class I18n {

  langue = signal<Langue>('fr');
  traductions = signal<any>({});

  constructor(private http: HttpClient) {
    this.chargerLangue('fr');
  }

  chargerLangue(langue: Langue): void {
    this.http.get<any>(`assets/i18n/${langue}.json`).subscribe({
      next: (data) => {
        this.traductions.set(data);
        this.langue.set(langue);

        document.documentElement.dir = langue === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = langue;
      },
      error: (erreur) => {
        console.error('Erreur de traduction :', erreur);
      }
    });
  }

  changerLangue(langue: Langue): void {
    this.chargerLangue(langue);
  }

  traduire(cle: string): string {
    return cle.split('.').reduce(
      (objet: any, partie: string) => objet?.[partie],
      this.traductions()
    ) ?? cle;
  }
}

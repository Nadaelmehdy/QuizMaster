
import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class Timer {

  tempsRestant = signal(0);
  enMarche = signal(false);

  constructor() {
    effect((onCleanup) => {
      if (!this.enMarche()) {
        return;
      }

      const interval = setInterval(() => {
        if (this.tempsRestant() > 1) {
          this.tempsRestant.update(temps => temps - 1);
        } else {
          this.tempsRestant.set(0);
          this.enMarche.set(false);
        }
      }, 1000);

      onCleanup(() => clearInterval(interval));
    });
  }

  demarrer(duree: number): void {
    this.tempsRestant.set(duree);
    this.enMarche.set(true);
  }

  mettreEnPause(): void {
    this.enMarche.set(false);
  }

  reprendre(): void {
    if (this.tempsRestant() > 0) {
      this.enMarche.set(true);
    }
  }

  reinitialiser(duree: number): void {
    this.enMarche.set(false);
    this.tempsRestant.set(duree);
  }

  arreter(): void {
    this.enMarche.set(false);
    this.tempsRestant.set(0);
  }
}

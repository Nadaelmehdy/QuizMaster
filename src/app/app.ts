
import { Component, inject, signal } from '@angular/core';
import {
  Router,
  RouterOutlet,
  NavigationEnd
} from '@angular/router';
import { filter } from 'rxjs';
import { Navbar } from './shared/components/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private router = inject(Router);

  private routesSansNavbar = [
    '/login',
    '/login-etudiant',
    '/login-professeur',
    '/passage-quiz'
  ];

  afficherNavbar = signal(
    !this.routesSansNavbar.some(route =>
      this.router.url.startsWith(route)
    )
  );

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(event => {
        const url = (event as NavigationEnd).urlAfterRedirects;

        this.afficherNavbar.set(
          !this.routesSansNavbar.some(route =>
            url.startsWith(route)
          )
        );
      });
  }
}



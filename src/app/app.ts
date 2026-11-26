import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Notifications } from './core/notifications';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header>
      <strong>DriveEasy</strong>
      <nav>
        <a routerLink="/tableau-de-bord" routerLinkActive="actif">Tableau de bord</a>
        <a routerLink="/vehicules" routerLinkActive="actif">Véhicules</a>
        <a routerLink="/clients" routerLinkActive="actif">Clients</a>
        <a routerLink="/locations" routerLinkActive="actif">Locations</a>
      </nav>
    </header>
    <main>
      @if (notifications.courante(); as n) {
        <div class="message" [class.erreur]="n.type === 'erreur'" role="alert">
          <span>{{ n.texte }}</span>
          <button type="button" class="lien" (click)="notifications.fermer()">Fermer</button>
        </div>
      }
      <router-outlet />
    </main>
  `,
})
export class App {
  readonly notifications = inject(Notifications);

  constructor() {
    // A message belongs to the page where it appeared
    inject(Router).events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.notifications.fermer();
      }
    });
  }
}

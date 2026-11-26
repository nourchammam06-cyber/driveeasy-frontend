import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { LocationApi, VehiculeApi } from '../../core/api';
import { Statistiques, Vehicule } from '../../core/models';
import { Notifications } from '../../core/notifications';

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly notifications = inject(Notifications);
  private readonly locations = inject(LocationApi);
  private readonly vehicules = inject(VehiculeApi);

  readonly stats = signal<Statistiques | null>(null);
  private readonly flotte = signal<Vehicule[]>([]);

  readonly mois = computed(() => {
    const entrees = Object.entries(this.stats()?.revenuMensuel ?? {});
    const max = Math.max(1, ...entrees.map(([, montant]) => montant));
    return entrees.map(([nom, montant]) => ({ nom, montant, largeur: (montant / max) * 100 }));
  });

  constructor() {
    this.charger();
  }

  charger() {
    this.locations.statistiques().subscribe({
      next: (s) => this.stats.set(s),
      error: (e) => this.notifications.erreur(e),
    });
    // Only used to show names; the statistics stay usable if this call fails
    this.vehicules.lister().subscribe({ next: (v) => this.flotte.set(v), error: () => this.flotte.set([]) });
  }

  nomVehicule(id: number): string {
    const v = this.flotte().find((x) => x.id === id);
    return v ? `${v.marque} ${v.modele} (${v.immatriculation})` : `Véhicule n° ${id}`;
  }
}

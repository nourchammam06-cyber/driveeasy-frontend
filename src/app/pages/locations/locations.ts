import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClientApi, LocationApi, VehiculeApi } from '../../core/api';
import {
  Client, Location, LocationDetail, LocationRequest, Page, STATUTS_LOCATION, Simulation, Vehicule,
} from '../../core/models';
import { Notifications } from '../../core/notifications';
import { dateIso } from '../../core/utils';

type Etape = { type: 'depart' | 'retour'; location: Location };

@Component({
  selector: 'app-locations',
  imports: [ReactiveFormsModule, DatePipe, DecimalPipe],
  templateUrl: './locations.html',
})
export class Locations {
  private readonly api = inject(LocationApi);
  private readonly clientApi = inject(ClientApi);
  private readonly vehiculeApi = inject(VehiculeApi);
  private readonly notifications = inject(Notifications);
  private readonly fb = inject(FormBuilder);

  readonly statuts = STATUTS_LOCATION;
  readonly aujourdhui = dateIso();

  readonly page = signal<Page<Location> | null>(null);
  readonly numeroPage = signal(0);
  readonly clients = signal<Client[]>([]);
  readonly vehicules = signal<Vehicule[]>([]);
  readonly formulaireOuvert = signal(false);
  readonly simulation = signal<Simulation | null>(null);
  readonly detail = signal<LocationDetail | null>(null);
  readonly etape = signal<Etape | null>(null);

  readonly filtres = this.fb.nonNullable.group({
    statut: '', clientId: '', vehiculeId: '', dateDebut: '', dateFin: '',
  });

  readonly form = this.fb.nonNullable.group({
    clientId: [0, Validators.min(1)],
    vehiculeId: [0, Validators.min(1)],
    dateDebut: [dateIso(), Validators.required],
    dateFinPrevue: [dateIso(1), Validators.required],
  });

  readonly etapeForm = this.fb.group({
    km: this.fb.control<number | null>(null, [Validators.required, Validators.min(0)]),
    dateRetour: this.fb.control(dateIso(), { nonNullable: true }),
  });

  constructor() {
    // A price shown for old choices would be misleading
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.simulation.set(null));
    this.chargerReferences();
    this.charger();
  }

  charger() {
    this.api.lister({ ...this.filtres.getRawValue(), page: this.numeroPage(), size: 10 }).subscribe({
      next: (p) => this.page.set(p),
      error: (e) => this.notifications.erreur(e),
    });
  }

  /** Clients and vehicles feed the drop-down lists and give names to ids. */
  chargerReferences() {
    this.clientApi.rechercher().subscribe({
      next: (c) => this.clients.set(c),
      error: (e) => this.notifications.erreur(e),
    });
    this.vehiculeApi.lister().subscribe({
      next: (v) => this.vehicules.set(v),
      error: (e) => this.notifications.erreur(e),
    });
  }

  filtrer() {
    this.numeroPage.set(0);
    this.charger();
  }

  reinitialiser() {
    this.filtres.reset();
    this.filtrer();
  }

  allerPage(numero: number) {
    this.numeroPage.set(numero);
    this.charger();
  }

  nomClient(id: number): string {
    const c = this.clients().find((x) => x.id === id);
    return c ? `${c.prenom} ${c.nom}` : `Client n° ${id}`;
  }

  nomVehicule(id: number): string {
    const v = this.vehicules().find((x) => x.id === id);
    return v ? `${v.marque} ${v.modele} (${v.immatriculation})` : `Véhicule n° ${id}`;
  }

  ouvrirReservation() {
    this.form.reset();
    this.chargerReferences();
    this.formulaireOuvert.set(true);
  }

  simuler() {
    const request = this.demande();
    if (request) {
      this.api.simuler(request).subscribe({
        next: (s) => this.simulation.set(s),
        error: (e) => this.notifications.erreur(e),
      });
    }
  }

  reserver() {
    const request = this.demande();
    if (request) {
      this.api.reserver(request).subscribe({
        next: (l) => {
          this.formulaireOuvert.set(false);
          this.apresSucces(`Réservation n° ${l.id} créée`);
        },
        error: (e) => this.notifications.erreur(e),
      });
    }
  }

  voir(location: Location) {
    this.api.detail(location.id).subscribe({
      next: (d) => this.detail.set(d),
      error: (e) => this.notifications.erreur(e),
    });
  }

  ouvrirEtape(type: Etape['type'], location: Location) {
    const vehicule = this.vehicules().find((v) => v.id === location.vehiculeId);
    this.etapeForm.reset({
      km: type === 'retour' ? location.kmDepart : (vehicule?.kilometrage ?? null),
      dateRetour: dateIso(),
    });
    this.etape.set({ type, location });
  }

  validerEtape() {
    const etape = this.etape();
    const { km, dateRetour } = this.etapeForm.getRawValue();
    if (!etape || km === null || this.etapeForm.invalid) {
      this.etapeForm.markAllAsTouched();
      return;
    }
    const appel = etape.type === 'depart'
      ? this.api.depart(etape.location.id, km)
      : this.api.retour(etape.location.id, km, dateRetour);
    appel.subscribe({
      next: (l) => {
        this.etape.set(null);
        this.apresSucces(etape.type === 'depart'
          ? `Location n° ${l.id} démarrée`
          : `Location n° ${l.id} terminée : ${l.montantTotal.toFixed(2)} DT, dont ${l.penalite.toFixed(2)} DT de pénalité`);
      },
      error: (e) => this.notifications.erreur(e),
    });
  }

  annuler(location: Location) {
    if (!confirm(`Annuler la réservation n° ${location.id} ?`)) {
      return;
    }
    this.api.annuler(location.id).subscribe({
      next: () => this.apresSucces('Réservation annulée'),
      error: (e) => this.notifications.erreur(e),
    });
  }

  private demande(): LocationRequest | null {
    // <select> values may arrive as strings
    const v = this.form.getRawValue();
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return null;
    }
    return { ...v, clientId: Number(v.clientId), vehiculeId: Number(v.vehiculeId) };
  }

  private apresSucces(message: string) {
    this.notifications.succes(message);
    this.detail.set(null);
    this.charger();
    this.chargerReferences();
  }
}

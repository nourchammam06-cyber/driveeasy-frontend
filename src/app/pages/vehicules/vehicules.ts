import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { VehiculeApi } from '../../core/api';
import { BOITES, Boite, CARBURANTS, Carburant, STATUTS_VEHICULE, StatutVehicule, Vehicule } from '../../core/models';
import { Notifications } from '../../core/notifications';

@Component({
  selector: 'app-vehicules',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './vehicules.html',
})
export class Vehicules {
  private readonly api = inject(VehiculeApi);
  private readonly notifications = inject(Notifications);
  private readonly fb = inject(FormBuilder);

  readonly carburants = CARBURANTS;
  readonly boites = BOITES;
  readonly statuts = STATUTS_VEHICULE;
  readonly anneeMax = new Date().getFullYear();

  readonly vehicules = signal<Vehicule[]>([]);
  readonly formulaireOuvert = signal(false);
  readonly idModifie = signal<number | null>(null);

  readonly filtres = this.fb.nonNullable.group({ carburant: '', statut: '', prixMax: this.fb.control<number | null>(null) });

  readonly form = this.fb.nonNullable.group({
    immatriculation: ['', Validators.required],
    marque: ['', Validators.required],
    modele: ['', Validators.required],
    annee: [this.anneeMax, [Validators.required, Validators.min(1900), Validators.max(this.anneeMax)]],
    couleur: ['', Validators.required],
    carburant: ['ESSENCE' as Carburant],
    boite: ['MANUELLE' as Boite],
    nbPlaces: [5, [Validators.required, Validators.min(1)]],
    kilometrage: [0, [Validators.required, Validators.min(0)]],
    prixJournalier: [100, [Validators.required, Validators.min(0.01)]],
    statut: ['DISPONIBLE' as StatutVehicule],
    imageUrl: [''],
  });

  constructor() {
    this.charger();
  }

  charger() {
    this.api.lister(this.filtres.getRawValue()).subscribe({
      next: (liste) => this.vehicules.set(liste),
      error: (e) => this.notifications.erreur(e),
    });
  }

  reinitialiser() {
    this.filtres.reset();
    this.charger();
  }

  ouvrir(vehicule?: Vehicule) {
    this.form.reset();
    if (vehicule) {
      this.form.patchValue({ ...vehicule, imageUrl: vehicule.imageUrl ?? '' });
    }
    this.idModifie.set(vehicule?.id ?? null);
    this.formulaireOuvert.set(true);
  }

  enregistrer() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valeur = this.form.getRawValue();
    this.api.enregistrer({ ...valeur, imageUrl: valeur.imageUrl || null }, this.idModifie()).subscribe({
      next: () => this.apresSucces('Véhicule enregistré'),
      error: (e) => this.notifications.erreur(e),
    });
  }

  changerStatut(vehicule: Vehicule, statut: StatutVehicule) {
    this.api.changerStatut(vehicule.id, statut).subscribe({
      next: () => this.apresSucces('Statut mis à jour'),
      error: (e) => this.notifications.erreur(e),
    });
  }

  supprimer(vehicule: Vehicule) {
    if (!confirm(`Supprimer le véhicule ${vehicule.immatriculation} ?`)) {
      return;
    }
    this.api.supprimer(vehicule.id).subscribe({
      next: () => this.apresSucces('Véhicule supprimé'),
      error: (e) => this.notifications.erreur(e),
    });
  }

  private apresSucces(message: string) {
    this.notifications.succes(message);
    this.formulaireOuvert.set(false);
    this.charger();
  }
}

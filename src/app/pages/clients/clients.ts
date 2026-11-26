import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClientApi } from '../../core/api';
import { CATEGORIES, CategorieClient, Client, Eligibilite } from '../../core/models';
import { Notifications } from '../../core/notifications';

@Component({
  selector: 'app-clients',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './clients.html',
})
export class Clients {
  private readonly api = inject(ClientApi);
  private readonly notifications = inject(Notifications);
  private readonly fb = inject(FormBuilder);

  readonly categories = CATEGORIES;
  readonly clients = signal<Client[]>([]);
  readonly formulaireOuvert = signal(false);
  readonly idModifie = signal<number | null>(null);
  readonly eligibilite = signal<{ nom: string; resultat: Eligibilite } | null>(null);

  readonly filtres = this.fb.nonNullable.group({ nom: '', cin: '', email: '' });

  // Age and license rules are checked by the backend, which returns the message to show
  readonly form = this.fb.nonNullable.group({
    cin: ['', Validators.required],
    nom: ['', Validators.required],
    prenom: ['', Validators.required],
    dateNaissance: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    telephone: ['', Validators.required],
    adresse: ['', Validators.required],
    numeroPermis: ['', Validators.required],
    dateExpirationPermis: ['', Validators.required],
  });

  constructor() {
    this.charger();
  }

  charger() {
    this.api.rechercher(this.filtres.getRawValue()).subscribe({
      next: (liste) => this.clients.set(liste),
      error: (e) => this.notifications.erreur(e),
    });
  }

  reinitialiser() {
    this.filtres.reset();
    this.charger();
  }

  ouvrir(client?: Client) {
    this.form.reset();
    if (client) {
      this.form.patchValue(client);
    }
    this.idModifie.set(client?.id ?? null);
    this.formulaireOuvert.set(true);
  }

  enregistrer() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.api.enregistrer(this.form.getRawValue(), this.idModifie()).subscribe({
      next: () => this.apresSucces('Client enregistré'),
      error: (e) => this.notifications.erreur(e),
    });
  }

  verifier(client: Client) {
    this.api.eligibilite(client.id).subscribe({
      next: (resultat) => this.eligibilite.set({ nom: `${client.prenom} ${client.nom}`, resultat }),
      error: (e) => this.notifications.erreur(e),
    });
  }

  changerCategorie(client: Client, categorie: string) {
    this.api.changerCategorie(client.id, categorie as CategorieClient).subscribe({
      next: () => this.apresSucces('Catégorie mise à jour'),
      error: (e) => {
        this.notifications.erreur(e);
        this.charger();
      },
    });
  }

  supprimer(client: Client) {
    if (!confirm(`Supprimer le client ${client.prenom} ${client.nom} ?`)) {
      return;
    }
    this.api.supprimer(client.id).subscribe({
      next: () => this.apresSucces('Client supprimé'),
      error: (e) => this.notifications.erreur(e),
    });
  }

  private apresSucces(message: string) {
    this.notifications.succes(message);
    this.formulaireOuvert.set(false);
    this.eligibilite.set(null);
    this.charger();
  }
}

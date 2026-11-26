import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import {
  CategorieClient, Client, ClientRequest, Eligibilite, Location, LocationDetail, LocationRequest, Page,
  Simulation, Statistiques, StatutVehicule, Vehicule, VehiculeRequest,
} from './models';

/** Drops empty filters so they are not sent as query parameters. */
export function toParams(filters: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value !== null && value !== undefined) {
      params = params.set(key, String(value));
    }
  }
  return params;
}

@Injectable({ providedIn: 'root' })
export class VehiculeApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/vehicules`;

  lister(filtres: object = {}) {
    return this.http.get<Vehicule[]>(this.url, { params: toParams(filtres) });
  }
  disponibles(dateDebut: string, dateFin: string) {
    return this.http.get<Vehicule[]>(`${this.url}/disponibles`, { params: toParams({ dateDebut, dateFin }) });
  }
  enregistrer(request: VehiculeRequest, id: number | null) {
    return id === null
      ? this.http.post<Vehicule>(this.url, request)
      : this.http.put<Vehicule>(`${this.url}/${id}`, request);
  }
  changerStatut(id: number, statut: StatutVehicule) {
    return this.http.patch<Vehicule>(`${this.url}/${id}/statut`, { statut });
  }
  supprimer(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class ClientApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/clients`;

  rechercher(filtres: object = {}) {
    return this.http.get<Client[]>(this.url, { params: toParams(filtres) });
  }
  enregistrer(request: ClientRequest, id: number | null) {
    return id === null
      ? this.http.post<Client>(this.url, request)
      : this.http.put<Client>(`${this.url}/${id}`, request);
  }
  eligibilite(id: number) {
    return this.http.get<Eligibilite>(`${this.url}/${id}/eligibilite`);
  }
  changerCategorie(id: number, categorie: CategorieClient) {
    return this.http.patch<Client>(`${this.url}/${id}/categorie`, { categorie });
  }
  supprimer(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class LocationApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/locations`;

  lister(filtres: object) {
    return this.http.get<Page<Location>>(this.url, { params: toParams(filtres) });
  }
  detail(id: number) {
    return this.http.get<LocationDetail>(`${this.url}/${id}`);
  }
  simuler(request: LocationRequest) {
    return this.http.post<Simulation>(`${this.url}/simulation`, request);
  }
  reserver(request: LocationRequest) {
    return this.http.post<Location>(this.url, request);
  }
  depart(id: number, kmDepart: number | null) {
    return this.http.patch<Location>(`${this.url}/${id}/depart`, { kmDepart });
  }
  retour(id: number, kmRetour: number, dateRetourEffectif: string) {
    return this.http.patch<Location>(`${this.url}/${id}/retour`, { kmRetour, dateRetourEffectif });
  }
  annuler(id: number) {
    return this.http.patch<Location>(`${this.url}/${id}/annulation`, {});
  }
  statistiques() {
    return this.http.get<Statistiques>(`${this.url}/statistiques`);
  }
}

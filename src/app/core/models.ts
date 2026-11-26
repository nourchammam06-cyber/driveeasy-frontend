// Same shapes as the backend DTOs. Dates are "yyyy-MM-dd" strings.
export const CARBURANTS = ['ESSENCE', 'DIESEL', 'ELECTRIQUE', 'HYBRIDE'] as const;
export const BOITES = ['MANUELLE', 'AUTOMATIQUE'] as const;
export const STATUTS_VEHICULE = ['DISPONIBLE', 'LOUE', 'MAINTENANCE'] as const;
export const CATEGORIES = ['STANDARD', 'FIDELE', 'VIP'] as const;
export const STATUTS_LOCATION = ['RESERVEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'] as const;

export type Carburant = (typeof CARBURANTS)[number];
export type Boite = (typeof BOITES)[number];
export type StatutVehicule = (typeof STATUTS_VEHICULE)[number];
export type CategorieClient = (typeof CATEGORIES)[number];
export type StatutLocation = (typeof STATUTS_LOCATION)[number];

export interface VehiculeRequest {
  immatriculation: string;
  marque: string;
  modele: string;
  annee: number;
  couleur: string;
  carburant: Carburant;
  boite: Boite;
  nbPlaces: number;
  kilometrage: number;
  prixJournalier: number;
  statut?: StatutVehicule;
  imageUrl: string | null;
}

export interface Vehicule extends VehiculeRequest {
  id: number;
  statut: StatutVehicule;
}

export interface ClientRequest {
  cin: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  email: string;
  telephone: string;
  adresse: string;
  numeroPermis: string;
  dateExpirationPermis: string;
}

export interface Client extends ClientRequest {
  id: number;
  categorieClient: CategorieClient;
  dateInscription: string;
}

export interface Eligibilite {
  eligible: boolean;
  age: number;
  licenseValid: boolean;
  reason: string | null;
}

export interface LocationRequest {
  clientId: number;
  vehiculeId: number;
  dateDebut: string;
  dateFinPrevue: string;
}

export interface Location extends LocationRequest {
  id: number;
  dateRetourEffectif: string | null;
  kmDepart: number | null;
  kmRetour: number | null;
  prixJournalierApplique: number;
  montantTotal: number;
  penalite: number;
  statut: StatutLocation;
  dateCreation: string;
}

export interface LocationDetail {
  location: Location;
  client: { nom: string; prenom: string; cin: string; email: string; telephone: string } | null;
  vehicule: { marque: string; modele: string; immatriculation: string; kilometrage: number } | null;
}

export interface Simulation {
  nombreJours: number;
  prixJournalier: number;
  montantBase: number;
  tauxRemise: number;
  montantRemise: number;
  montantTotal: number;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface Statistiques {
  revenuTotal: number;
  revenuMensuel: Record<string, number>;
  tauxOccupation: number;
  vehiculesLesPlusLoues: { vehiculeId: number; nombreLocations: number }[];
  locationsEnCours: number;
  locationsTerminees: number;
}

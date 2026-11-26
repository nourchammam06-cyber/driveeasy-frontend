import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tableau-de-bord' },
  { path: 'tableau-de-bord', title: 'DriveEasy - Tableau de bord',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard) },
  { path: 'vehicules', title: 'DriveEasy - Véhicules',
    loadComponent: () => import('./pages/vehicules/vehicules').then((m) => m.Vehicules) },
  { path: 'clients', title: 'DriveEasy - Clients',
    loadComponent: () => import('./pages/clients/clients').then((m) => m.Clients) },
  { path: 'locations', title: 'DriveEasy - Locations',
    loadComponent: () => import('./pages/locations/locations').then((m) => m.Locations) },
  { path: '**', redirectTo: 'tableau-de-bord' },
];

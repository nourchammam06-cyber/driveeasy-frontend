import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LocationApi, VehiculeApi, toParams } from './api';

describe('API services', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('does not send empty filters', () => {
    expect(toParams({ statut: '', prixMax: null, page: 0 }).toString()).toBe('page=0');
  });

  it('goes through the gateway', () => {
    TestBed.inject(VehiculeApi).lister().subscribe();
    http.expectOne('http://localhost:8080/api/vehicules').flush([]);
  });

  it('creates with POST and updates with PUT', () => {
    const api = TestBed.inject(VehiculeApi);
    api.enregistrer({} as never, null).subscribe();
    api.enregistrer({} as never, 4).subscribe();
    expect(http.expectOne('http://localhost:8080/api/vehicules').request.method).toBe('POST');
    expect(http.expectOne('http://localhost:8080/api/vehicules/4').request.method).toBe('PUT');
  });

  it('sends the return data with PATCH', () => {
    TestBed.inject(LocationApi).retour(7, 1500, '2026-11-29').subscribe();
    const call = http.expectOne('http://localhost:8080/api/locations/7/retour');
    expect(call.request.method).toBe('PATCH');
    expect(call.request.body).toEqual({ kmRetour: 1500, dateRetourEffectif: '2026-11-29' });
  });
});

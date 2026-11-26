import { HttpErrorResponse } from '@angular/common/http';
import { dateIso, messageErreur } from './utils';

describe('utils', () => {
  it('explains that the gateway is unreachable', () => {
    expect(messageErreur(new HttpErrorResponse({ status: 0 }))).toContain('8080');
  });

  it('shows the backend message and its details', () => {
    const error = new HttpErrorResponse({ status: 400, error: { message: 'Invalide', details: ['cin : vide'] } });
    expect(messageErreur(error)).toBe('Invalide : cin : vide');
  });

  it('formats local dates and crosses month ends', () => {
    expect(dateIso(1, new Date(2026, 10, 30))).toBe('2026-12-01');
  });
});

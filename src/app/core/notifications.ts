import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { messageErreur } from './utils';

export interface Notification {
  type: 'succes' | 'erreur';
  texte: string;
}

@Injectable({ providedIn: 'root' })
export class Notifications {
  readonly courante = signal<Notification | null>(null);

  succes(texte: string) {
    this.courante.set({ type: 'succes', texte });
  }
  erreur(error: HttpErrorResponse) {
    this.courante.set({ type: 'erreur', texte: messageErreur(error) });
  }
  fermer() {
    this.courante.set(null);
  }
}

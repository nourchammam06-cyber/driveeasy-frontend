import { HttpErrorResponse } from '@angular/common/http';

/** Turns the backend's JSON error into one readable message. */
export function messageErreur(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return "Impossible de joindre l'API Gateway (port 8080). Vérifiez que le backend est démarré.";
  }
  const message: string = error.error?.message ?? `Erreur ${error.status}`;
  const details: string[] = error.error?.details ?? [];
  return details.length ? `${message} : ${details.join(', ')}` : message;
}

/** Local date as yyyy-MM-dd (toISOString would shift it to UTC). */
export function dateIso(joursApres = 0, base = new Date()): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + joursApres);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

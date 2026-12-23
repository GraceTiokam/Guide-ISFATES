import { HttpErrorResponse } from '@angular/common/http';
import { Observable, TimeoutError, catchError, map, of, startWith, timeout } from 'rxjs';
import { Etat } from '../models/etat.model';

const DELAI_MAX_MS = 15_000;

export function messageErreur(erreur: unknown): string {
  if (erreur instanceof TimeoutError) {
    return 'Le service met trop de temps à répondre. Réessayez dans un instant.';
  }
  if (erreur instanceof HttpErrorResponse) {
    if (erreur.status === 0) {
      return 'Connexion impossible. Vérifiez votre réseau, puis réessayez.';
    }
    if (erreur.status === 404) {
      return 'Cette page n’existe pas ou plus dans la base iNaturalist.';
    }
    if (erreur.status === 429) {
      return 'Trop de demandes en peu de temps. Patientez une minute avant de réessayer.';
    }
    return `Le service est momentanément indisponible (code ${erreur.status}).`;
  }
  return 'Une erreur inattendue empêche l’affichage. Réessayez.';
}

/** Transforme une requête en suite d'états affichables : chargement, puis prêt, vide ou erreur. */
export function versEtat<T>(
  source: Observable<T>,
  estVide: (donnees: T) => boolean = () => false,
): Observable<Etat<T>> {
  return source.pipe(
    timeout(DELAI_MAX_MS),
    map((donnees): Etat<T> =>
      estVide(donnees) ? { statut: 'vide' } : { statut: 'pret', donnees },
    ),
    catchError((erreur: unknown) =>
      of<Etat<T>>({ statut: 'erreur', message: messageErreur(erreur) }),
    ),
    startWith<Etat<T>>({ statut: 'chargement' }),
  );
}

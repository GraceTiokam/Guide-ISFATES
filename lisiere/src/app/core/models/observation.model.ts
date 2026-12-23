import { Espece } from './espece.model';
import { Coordonnees } from './lieu.model';

/** Champs saisis par l'utilisateur. */
export interface SaisieObservation {
  espece: Espece;
  /** Date locale au format AAAA-MM-JJ. */
  date: string;
  nombre: number;
  lieuDit: string;
  note: string;
  coordonnees: Coordonnees | null;
  /** Nom du fichier photo dans le stockage de l'application. */
  photo: string | null;
}

export interface Observation extends SaisieObservation {
  id: string;
  creeLe: string;
}

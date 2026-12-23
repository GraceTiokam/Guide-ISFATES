import { CleGroupe } from './groupe.model';

export interface Espece {
  id: number;
  nom: string;
  nomLatin: string;
  groupe: CleGroupe;
  photoUrl: string | null;
}

export interface EspeceLocale extends Espece {
  nombreObservations: number;
}

export interface PageEspeces {
  especes: EspeceLocale[];
  total: number;
}

export interface PhotoCreditee {
  url: string;
  credit: string;
}

export interface FicheEspece extends Espece {
  photo: PhotoCreditee | null;
  famille: string | null;
}

export interface Signalement {
  id: number;
  date: string | null;
  lieu: string | null;
  photoUrl: string | null;
  url: string;
  /** Distance en mètres au lieu consulté ; `null` si iNaturalist masque la position exacte. */
  distance: number | null;
}

/** Nombre d'observations pour chacun des douze mois, janvier en premier. */
export type Saisonnalite = number[];

export type Periode = 'mois' | 'annee';

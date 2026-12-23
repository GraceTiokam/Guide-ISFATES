import { CodePays } from './pays.model';

export type CategorieLieu = 'campus' | 'administration' | 'transport' | 'courses' | 'loisirs';

export interface Coordonnees {
  latitude: number;
  longitude: number;
}

export interface Lieu extends Coordonnees {
  id: string;
  nom: string;
  categorie: CategorieLieu;
  pays: CodePays;
  adresse: string;
  conseil: string | null;
}

/** Lieu complété par sa distance à l’utilisateur, si la position est connue. */
export interface LieuProche extends Lieu {
  distanceKm: number | null;
}

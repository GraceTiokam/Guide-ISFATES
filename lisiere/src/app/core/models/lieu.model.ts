export interface Coordonnees {
  latitude: number;
  longitude: number;
  /** Précision en mètres, quand l'appareil la fournit. */
  precision?: number;
}

export interface Lieu extends Coordonnees {
  nom: string;
  /** Région et pays, pour distinguer les homonymes. */
  detail?: string;
  origine: 'position' | 'recherche';
}

export const RAYONS_KM = [2, 5, 10, 25, 50] as const;

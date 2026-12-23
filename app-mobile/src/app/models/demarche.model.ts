import { CodePays } from './pays.model';

export type PhaseDemarche = 'avant' | 'arrivee';

export interface Demarche {
  id: string;
  titre: string;
  pays: CodePays;
  phase: PhaseDemarche;
  resume: string;
  quand: string;
  ou: string;
  cout: string | null;
  etapes: string[];
  documents: string[];
  lien: { libelle: string; url: string } | null;
}

/** Avancement de l’utilisateur sur une démarche, enregistré sur l’appareil. */
export interface SuiviDemarche {
  terminee: boolean;
  documentsPrets: string[];
}

import { CodePays } from './pays.model';

/** Échéance du guide : elle revient chaque année à la même date. */
export interface EcheanceAnnuelle {
  id: string;
  titre: string;
  mois: number;
  jour: number;
  /** Renseignée quand la date est approximative, par exemple « Dès mars ». */
  periode: string | null;
  pays: CodePays[];
  description: string;
  demarcheId: string | null;
}

/** Échéance affichée dans l’application, avec sa prochaine date (aaaa-mm-jj). */
export interface Echeance {
  id: string;
  titre: string;
  date: string;
  periode: string | null;
  pays: CodePays[];
  description: string;
  demarcheId: string | null;
  personnelle: boolean;
}

/** Valeurs saisies dans le formulaire d’ajout. */
export interface NouvelleEcheance {
  titre: string;
  date: string;
  pays: CodePays;
}

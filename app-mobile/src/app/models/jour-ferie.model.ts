import { CodePays } from './pays.model';

/** Réponse de l’API Nager.Date (https://date.nager.at/Api). */
export interface JourFerieApi {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  global: boolean;
  counties: string[] | null;
  types: string[];
}

export interface JourFerie {
  date: string;
  nom: string;
  nomLocal: string;
  pays: CodePays;
}

/** Copie locale de la dernière réponse, utilisée hors connexion. */
export interface CacheJoursFeries {
  recupereLe: string;
  jours: JourFerie[];
}

export type EtatChargement = 'chargement' | 'pret' | 'hors-ligne' | 'erreur';

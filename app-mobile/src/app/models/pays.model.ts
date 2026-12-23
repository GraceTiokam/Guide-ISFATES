export type CodePays = 'FR' | 'DE' | 'LU';

export interface Pays {
  code: CodePays;
  nom: string;
  /** Nom précédé de sa préposition : « en France », « au Luxembourg ». */
  localisation: string;
}

export const LISTE_PAYS: Pays[] = [
  { code: 'FR', nom: 'France', localisation: 'en France' },
  { code: 'DE', nom: 'Allemagne', localisation: 'en Allemagne' },
  { code: 'LU', nom: 'Luxembourg', localisation: 'au Luxembourg' },
];

export function trouverPays(code: CodePays): Pays {
  return LISTE_PAYS.find((pays) => pays.code === code) ?? LISTE_PAYS[0];
}

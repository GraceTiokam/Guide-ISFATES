/** Clés des groupes d'espèces ; elles servent aussi de suffixe aux couleurs CSS `--groupe-*`. */
export type CleGroupe =
  | 'oiseaux'
  | 'plantes'
  | 'insectes'
  | 'champignons'
  | 'mammiferes'
  | 'reptiles'
  | 'arachnides'
  | 'autres';

export interface Groupe {
  cle: CleGroupe;
  nom: string;
  /** « iconic taxa » iNaturalist rassemblés dans ce groupe. */
  taxons: string[];
}

export const GROUPES: Groupe[] = [
  { cle: 'oiseaux', nom: 'Oiseaux', taxons: ['Aves'] },
  { cle: 'plantes', nom: 'Plantes', taxons: ['Plantae'] },
  { cle: 'insectes', nom: 'Insectes', taxons: ['Insecta'] },
  { cle: 'champignons', nom: 'Champignons', taxons: ['Fungi'] },
  { cle: 'mammiferes', nom: 'Mammifères', taxons: ['Mammalia'] },
  { cle: 'reptiles', nom: 'Reptiles et amphibiens', taxons: ['Reptilia', 'Amphibia'] },
  { cle: 'arachnides', nom: 'Araignées', taxons: ['Arachnida'] },
];

const AUTRES: Groupe = { cle: 'autres', nom: 'Autre groupe', taxons: [] };

export function trouverGroupe(cle: CleGroupe): Groupe {
  return GROUPES.find((g) => g.cle === cle) ?? AUTRES;
}

export function groupeDepuisTaxon(taxon: string | null | undefined): CleGroupe {
  return GROUPES.find((g) => taxon && g.taxons.includes(taxon))?.cle ?? 'autres';
}

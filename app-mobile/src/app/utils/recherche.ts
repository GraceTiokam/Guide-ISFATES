/** Met un texte en minuscules et retire ses accents. */
function normaliser(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Recherche insensible à la casse et aux accents. Une recherche vide accepte tout. */
export function contientRecherche(texte: string, recherche: string): boolean {
  return normaliser(texte).includes(normaliser(recherche.trim()));
}

/** État d'une donnée distante, tel qu'une vue doit le représenter. */
export type Etat<T> =
  | { statut: 'chargement' }
  | { statut: 'erreur'; message: string }
  | { statut: 'vide' }
  | { statut: 'pret'; donnees: T };

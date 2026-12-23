/** Fonctions sur les dates au format aaaa-mm-jj, sans heure ni fuseau horaire. */

const MS_PAR_JOUR = 24 * 60 * 60 * 1000;

export function versDateIso(date: Date): string {
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mois}-${jour}`;
}

export function aujourdhui(): string {
  return versDateIso(new Date());
}

/** Nombre de jours entre deux dates. Le calcul en UTC évite le décalage de l’heure d’été. */
export function joursEntre(debut: string, fin: string): number {
  return Math.round((Date.parse(fin) - Date.parse(debut)) / MS_PAR_JOUR);
}

/** Prochaine date correspondant à un jour et un mois, à partir du jour de référence inclus. */
export function prochaineOccurrence(mois: number, jour: number, reference: string): string {
  const annee = Number(reference.slice(0, 4));
  const cetteAnnee = versDateIso(new Date(annee, mois - 1, jour));
  return cetteAnnee >= reference ? cetteAnnee : versDateIso(new Date(annee + 1, mois - 1, jour));
}

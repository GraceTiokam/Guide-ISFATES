/** Date locale au format AAAA-MM-JJ (`toISOString` donnerait la date UTC, fausse autour de minuit). */
export function dateLocaleIso(date = new Date()): string {
  const deuxChiffres = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;
}

/** `crypto.randomUUID` n'existe qu'en HTTPS ou sur localhost ; ceci fonctionne aussi en réseau local. */
export function nouvelIdentifiant(): string {
  const aleatoire = crypto.getRandomValues(new Uint32Array(2));
  return `${Date.now().toString(36)}-${aleatoire[0].toString(36)}${aleatoire[1].toString(36)}`;
}

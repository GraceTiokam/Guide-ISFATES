import { Coordonnees } from '../models/lieu.model';

const RAYON_TERRE_M = 6_371_000;

/** Distance à vol d'oiseau en mètres (formule de haversine). */
export function distanceEntre(a: Coordonnees, b: Coordonnees): number {
  const rad = (degres: number) => (degres * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * RAYON_TERRE_M * Math.asin(Math.sqrt(h));
}

import { Coordonnees } from '../models/lieu.model';

const RAYON_TERRE_KM = 6371;

const enRadians = (degres: number): number => (degres * Math.PI) / 180;

/** Distance à vol d’oiseau entre deux points (formule de haversine). */
export function distanceEnKm(depart: Coordonnees, arrivee: Coordonnees): number {
  const ecartLatitude = enRadians(arrivee.latitude - depart.latitude);
  const ecartLongitude = enRadians(arrivee.longitude - depart.longitude);
  const a =
    Math.sin(ecartLatitude / 2) ** 2 +
    Math.cos(enRadians(depart.latitude)) *
      Math.cos(enRadians(arrivee.latitude)) *
      Math.sin(ecartLongitude / 2) ** 2;
  return 2 * RAYON_TERRE_KM * Math.asin(Math.sqrt(a));
}

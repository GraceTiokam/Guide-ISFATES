import { CityId } from './city.model';

export interface Ride {
  readonly id: string;
  readonly from: CityId;
  readonly to: CityId;
  /** Date et heure locales, au format `AAAA-MM-JJTHH:mm`. */
  readonly departure: string;
  readonly driver: string;
  /** Nombre de places proposées, hors conducteur. */
  readonly seats: number;
  readonly passengers: readonly string[];
  /** Participation demandée par passager, en euros. */
  readonly price: number;
  readonly meetingPoint: string;
  readonly note: string;
}

/** Ce que saisit le conducteur : le reste est attribué par RideService. */
export type RideDraft = Omit<Ride, 'id' | 'driver' | 'passengers'>;

/**
 * Trajet du fichier JSON de démonstration. Le départ y est relatif
 * au jour du chargement, pour que les exemples restent à venir.
 */
export interface RideSeed extends Omit<Ride, 'departure'> {
  readonly inDays: number;
  readonly time: string;
}

export interface RideFilters {
  readonly text: string;
  readonly from: CityId | '';
  readonly to: CityId | '';
  readonly onlyFree: boolean;
}

export interface RideDay {
  /** Jour au format `AAAA-MM-JJ`. */
  readonly day: string;
  readonly rides: readonly Ride[];
}

/** Situation d'un trajet du point de vue de l'utilisateur. */
export type BookingStatus = 'own' | 'booked' | 'full' | 'open';

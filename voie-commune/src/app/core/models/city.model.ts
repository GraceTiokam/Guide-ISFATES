/** Code de l'ovale de nationalité apposé sur les véhicules. */
export type CountryCode = 'F' | 'D' | 'L';

export type CityId = 'metz' | 'nancy' | 'sarrebruck' | 'luxembourg' | 'belval';

export interface City {
  readonly id: CityId;
  readonly name: string;
  readonly country: CountryCode;
}

/** Liaison routière entre deux villes, valable dans les deux sens. */
export interface RoadLink {
  readonly between: readonly [CityId, CityId];
  readonly distanceKm: number;
  readonly durationMin: number;
  readonly roads: readonly string[];
}

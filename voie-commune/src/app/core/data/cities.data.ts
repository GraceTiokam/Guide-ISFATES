import { City, CityId, RoadLink } from '../models/city.model';

export const CITIES: readonly City[] = [
  { id: 'metz', name: 'Metz', country: 'F' },
  { id: 'sarrebruck', name: 'Sarrebruck', country: 'D' },
  { id: 'luxembourg', name: 'Luxembourg', country: 'L' },
  { id: 'belval', name: 'Belval', country: 'L' },
  { id: 'nancy', name: 'Nancy', country: 'F' },
];

/** Distances et durées approximatives, hors embouteillages. */
const ROAD_LINKS: readonly RoadLink[] = [
  { between: ['metz', 'sarrebruck'], distanceKm: 70, durationMin: 55, roads: ['A4', 'A320'] },
  { between: ['metz', 'luxembourg'], distanceKm: 65, durationMin: 55, roads: ['A31', 'A3'] },
  { between: ['metz', 'belval'], distanceKm: 60, durationMin: 50, roads: ['A31', 'A13'] },
  { between: ['metz', 'nancy'], distanceKm: 57, durationMin: 45, roads: ['A31'] },
  { between: ['sarrebruck', 'luxembourg'], distanceKm: 95, durationMin: 75, roads: ['A8', 'A13'] },
  { between: ['sarrebruck', 'belval'], distanceKm: 95, durationMin: 75, roads: ['A8', 'A13'] },
  { between: ['sarrebruck', 'nancy'], distanceKm: 125, durationMin: 90, roads: ['A4', 'A31'] },
  { between: ['luxembourg', 'belval'], distanceKm: 22, durationMin: 25, roads: ['A4'] },
  { between: ['luxembourg', 'nancy'], distanceKm: 120, durationMin: 95, roads: ['A3', 'A31'] },
  { between: ['belval', 'nancy'], distanceKm: 115, durationMin: 90, roads: ['A13', 'A31'] },
];

export function isCityId(value: unknown): value is CityId {
  return CITIES.some((city) => city.id === value);
}

export function getCity(id: CityId): City {
  return CITIES.find((city) => city.id === id)!;
}

/** Renvoie `undefined` si une ville manque ou si les deux sont identiques. */
export function findRoadLink(from: CityId | '', to: CityId | ''): RoadLink | undefined {
  if (!from || !to || from === to) {
    return undefined;
  }
  return ROAD_LINKS.find(({ between }) => between.includes(from) && between.includes(to));
}

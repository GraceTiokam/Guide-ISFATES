import { findRoadLink, getCity } from '../data/cities.data';
import { CityId } from '../models/city.model';
import { BookingStatus, Ride, RideDay, RideFilters } from '../models/ride.model';
import { addMinutes } from './date.utils';

export const MAX_SEATS = 4;

/** Plafond par passager : on partage les frais, on ne fait pas de bénéfice. */
const MAX_EUROS_PER_KM = 0.1;

export function seatsLeft(ride: Ride): number {
  return ride.seats - ride.passengers.length;
}

export function bookingStatus(ride: Ride, user: string): BookingStatus {
  if (ride.driver === user) {
    return 'own';
  }
  if (ride.passengers.includes(user)) {
    return 'booked';
  }
  return seatsLeft(ride) > 0 ? 'open' : 'full';
}

export function maxPrice(from: CityId | '', to: CityId | ''): number | undefined {
  const link = findRoadLink(from, to);
  return link && Math.ceil(link.distanceKm * MAX_EUROS_PER_KM);
}

export function arrivalOf(ride: Ride): Date {
  const duration = findRoadLink(ride.from, ride.to)?.durationMin ?? 0;
  return addMinutes(new Date(ride.departure), duration);
}

export function filterRides(rides: readonly Ride[], filters: RideFilters): Ride[] {
  const text = normalize(filters.text);
  return rides.filter(
    (ride) =>
      (!filters.from || ride.from === filters.from) &&
      (!filters.to || ride.to === filters.to) &&
      (!filters.onlyFree || seatsLeft(ride) > 0) &&
      searchableText(ride).includes(text),
  );
}

/** Regroupe par jour des trajets déjà triés par date de départ. */
export function groupByDay(rides: readonly Ride[]): RideDay[] {
  const days = new Map<string, Ride[]>();
  for (const ride of rides) {
    const day = ride.departure.slice(0, 10);
    days.set(day, [...(days.get(day) ?? []), ride]);
  }
  return Array.from(days, ([day, dayRides]) => ({ day, rides: dayRides }));
}

function searchableText(ride: Ride): string {
  const cities = `${getCity(ride.from).name} ${getCity(ride.to).name}`;
  return normalize(`${cities} ${ride.driver} ${ride.meetingPoint} ${ride.note}`);
}

/** Minuscules et sans accents : « république » et « Republique » se valent. */
function normalize(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

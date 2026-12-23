import { RideFilters } from '../models/ride.model';
import { arrivalOf, bookingStatus, filterRides, groupByDay, maxPrice } from './ride.rules';
import { makeRide } from './ride.testing';

const NO_FILTER: RideFilters = { text: '', from: '', to: '', onlyFree: false };

describe('Règles des trajets', () => {
  it('déduit la situation de l’utilisateur', () => {
    expect(bookingStatus(makeRide({ driver: 'Moi' }), 'Moi')).toBe('own');
    expect(bookingStatus(makeRide({ passengers: ['Moi'] }), 'Moi')).toBe('booked');
    expect(bookingStatus(makeRide({ passengers: ['A', 'B'] }), 'Moi')).toBe('full');
    expect(bookingStatus(makeRide(), 'Moi')).toBe('open');
  });

  it('plafonne le prix selon la distance, dans les deux sens', () => {
    expect(maxPrice('metz', 'sarrebruck')).toBe(7);
    expect(maxPrice('sarrebruck', 'metz')).toBe(7);
    expect(maxPrice('metz', 'metz')).toBeUndefined();
  });

  it('calcule l’heure d’arrivée', () => {
    expect(arrivalOf(makeRide())).toEqual(new Date('2099-05-04T08:55'));
  });

  it('cherche sans tenir compte des accents ni de la casse', () => {
    const rides = [makeRide({ meetingPoint: 'Place de la République' })];
    expect(filterRides(rides, { ...NO_FILTER, text: 'REPUBLIQUE' })).toHaveLength(1);
    expect(filterRides(rides, { ...NO_FILTER, text: 'aéroport' })).toHaveLength(0);
  });

  it('combine les filtres', () => {
    const rides = [makeRide(), makeRide({ passengers: ['A', 'B'] }), makeRide({ to: 'nancy' })];
    const filters: RideFilters = { ...NO_FILTER, to: 'sarrebruck', onlyFree: true };
    expect(filterRides(rides, filters)).toEqual([rides[0]]);
  });

  it('regroupe par jour en conservant l’ordre', () => {
    const rides = ['2099-05-04T08:00', '2099-05-04T18:00', '2099-05-05T07:00'].map((departure) =>
      makeRide({ departure }),
    );
    expect(groupByDay(rides).map((group) => [group.day, group.rides.length])).toEqual([
      ['2099-05-04', 2],
      ['2099-05-05', 1],
    ]);
  });
});

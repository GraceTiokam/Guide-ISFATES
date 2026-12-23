import { Ride } from '../models/ride.model';

/** Trajet valide pour les tests ; ne préciser que ce qui compte pour le cas testé. */
export function makeRide(overrides: Partial<Ride> = {}): Ride {
  return {
    id: 'test',
    from: 'metz',
    to: 'sarrebruck',
    departure: '2099-05-04T08:00',
    driver: 'Lukas Weber',
    seats: 2,
    passengers: [],
    price: 5,
    meetingPoint: 'Gare de Metz',
    note: '',
    ...overrides,
  };
}

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CURRENT_USER } from '../data/current-user';
import { RideSeed } from '../models/ride.model';
import { makeRide } from '../utils/ride.testing';
import { RideService } from './ride.service';

const SEED_URL = 'data/rides.json';

function makeSeed(id: string, inDays: number, passengers: string[] = []): RideSeed {
  const { departure, ...ride } = makeRide({ id, passengers });
  return { ...ride, inDays, time: departure.slice(11) };
}

describe('RideService', () => {
  let service: RideService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(RideService);
  });

  function respond(): void {
    http
      .expectOne(SEED_URL)
      .flush([makeSeed('later', 3), makeSeed('soon', 1), makeSeed('full', 2, ['A', 'B'])]);
  }

  it('charge puis trie les trajets par date', () => {
    expect(service.status()).toBe('loading');
    respond();
    expect(service.status()).toBe('ready');
    expect(service.upcoming().map((ride) => ride.id)).toEqual(['soon', 'full', 'later']);
  });

  it('signale un échec et permet de réessayer', () => {
    http.expectOne(SEED_URL).flush('', { status: 500, statusText: 'Erreur' });
    expect(service.status()).toBe('error');
    service.load();
    respond();
    expect(service.status()).toBe('ready');
  });

  it('réserve une seule place par personne, puis l’annule', () => {
    respond();
    service.book('soon');
    service.book('soon');
    expect(service.find('soon')?.passengers).toEqual([CURRENT_USER]);
    expect(service.asPassenger()).toHaveLength(1);
    service.cancelBooking('soon');
    expect(service.asPassenger()).toHaveLength(0);
  });

  it('refuse une réservation dans une voiture complète', () => {
    respond();
    service.book('full');
    expect(service.find('full')?.passengers).toEqual(['A', 'B']);
  });

  it('publie, modifie, supprime et conserve les changements', () => {
    respond();
    const { id, driver, passengers, ...draft } = makeRide();
    service.publish(draft);
    const published = service.asDriver()[0];
    expect(published.driver).toBe(CURRENT_USER);

    service.update(published.id, { ...draft, price: 3 });
    expect(service.asDriver()[0].price).toBe(3);
    expect(localStorage.getItem('voie-commune.rides')).toContain(published.id);

    service.remove(published.id);
    expect(service.asDriver()).toHaveLength(0);
  });
});

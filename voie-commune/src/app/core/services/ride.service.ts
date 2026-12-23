import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { CURRENT_USER } from '../data/current-user';
import { Ride, RideDraft } from '../models/ride.model';
import { bookingStatus } from '../utils/ride.rules';
import { ClockService } from './clock.service';
import { NotificationService } from './notification.service';
import { RideRepository } from './ride.repository';

export type LoadStatus = 'loading' | 'ready' | 'error';

/**
 * Source unique des trajets. Les composants lisent ses signaux et appellent
 * ses méthodes ; aucun ne modifie la liste directement.
 */
@Injectable({ providedIn: 'root' })
export class RideService {
  private readonly repository = inject(RideRepository);
  private readonly notifications = inject(NotificationService);
  private readonly now = inject(ClockService).now;

  private readonly rides = signal<readonly Ride[]>([]);
  private readonly loadStatus = signal<LoadStatus>('loading');
  private loading?: Subscription;

  readonly status = this.loadStatus.asReadonly();

  /** Trajets à venir, du plus proche au plus lointain. */
  readonly upcoming = computed(() =>
    this.rides()
      .filter((ride) => new Date(ride.departure) > this.now())
      .sort((a, b) => a.departure.localeCompare(b.departure)),
  );
  readonly asDriver = computed(() =>
    this.upcoming().filter((ride) => ride.driver === CURRENT_USER),
  );
  readonly asPassenger = computed(() =>
    this.upcoming().filter((ride) => ride.passengers.includes(CURRENT_USER)),
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.receive(this.repository.load());
  }

  /** Abandonne les modifications locales et reprend les données d'exemple. */
  reset(): void {
    this.receive(this.repository.loadSeeds(), 'Données d’exemple rétablies.');
  }

  find(id: string): Ride | undefined {
    return this.rides().find((ride) => ride.id === id);
  }

  publish(draft: RideDraft): void {
    const ride: Ride = { ...draft, id: crypto.randomUUID(), driver: CURRENT_USER, passengers: [] };
    this.commit([...this.rides(), ride], 'Trajet publié.');
  }

  update(id: string, draft: RideDraft): void {
    this.replace(id, (ride) => ({ ...ride, ...draft }), 'Modifications enregistrées.');
  }

  remove(id: string): void {
    this.commit(
      this.rides().filter((ride) => ride.id !== id),
      'Trajet supprimé.',
    );
  }

  book(id: string): void {
    // Cherché dans les trajets à venir : on ne réserve pas une voiture déjà partie.
    const ride = this.upcoming().find((candidate) => candidate.id === id);
    if (!ride || bookingStatus(ride, CURRENT_USER) !== 'open') {
      return;
    }
    this.replace(
      id,
      (current) => ({ ...current, passengers: [...current.passengers, CURRENT_USER] }),
      'Place réservée.',
    );
  }

  cancelBooking(id: string): void {
    this.replace(
      id,
      (ride) => ({ ...ride, passengers: ride.passengers.filter((name) => name !== CURRENT_USER) }),
      'Réservation annulée.',
    );
  }

  private receive(source: Observable<readonly Ride[]>, message?: string): void {
    this.loading?.unsubscribe();
    this.loadStatus.set('loading');
    this.loading = source.subscribe({
      next: (rides) => {
        this.rides.set(rides);
        this.loadStatus.set('ready');
        if (message) {
          this.notifications.show(message);
        }
      },
      error: () => this.loadStatus.set('error'),
    });
  }

  private replace(id: string, change: (ride: Ride) => Ride, message: string): void {
    this.commit(
      this.rides().map((ride) => (ride.id === id ? change(ride) : ride)),
      message,
    );
  }

  /** Une nouvelle référence de tableau suffit : tous les signaux dérivés suivent. */
  private commit(rides: readonly Ride[], message: string): void {
    this.rides.set(rides);
    this.repository.save(rides);
    this.notifications.show(message);
  }
}

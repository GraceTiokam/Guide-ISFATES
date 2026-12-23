import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, tap } from 'rxjs';
import { Ride, RideSeed } from '../models/ride.model';
import { addDays, toDayString } from '../utils/date.utils';

const STORAGE_KEY = 'voie-commune.rides';
const SEED_URL = 'data/rides.json';

/**
 * Accès aux données : seul endroit qui connaît leur provenance.
 * Brancher une véritable API reviendrait à ne modifier que ce fichier.
 */
@Injectable({ providedIn: 'root' })
export class RideRepository {
  private readonly http = inject(HttpClient);

  load(): Observable<readonly Ride[]> {
    const stored = this.readStorage();
    return stored ? of(stored) : this.loadSeeds();
  }

  save(rides: readonly Ride[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rides));
    } catch {
      // Stockage plein ou interdit : l'application reste utilisable en mémoire.
    }
  }

  loadSeeds(): Observable<readonly Ride[]> {
    return this.http.get<readonly RideSeed[]>(SEED_URL).pipe(
      map((seeds) => seeds.map((seed) => this.toRide(seed))),
      tap((rides) => this.save(rides)),
    );
  }

  private readStorage(): readonly Ride[] | null {
    try {
      const rides: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      return Array.isArray(rides) ? rides : null;
    } catch {
      return null;
    }
  }

  private toRide({ inDays, time, ...ride }: RideSeed): Ride {
    return { ...ride, departure: `${toDayString(addDays(new Date(), inDays))}T${time}` };
  }
}

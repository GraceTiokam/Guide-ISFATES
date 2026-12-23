import { Component, computed, input } from '@angular/core';

type SeatState = 'taken' | 'free' | 'unavailable';

interface Seat {
  readonly position: string;
  readonly state: SeatState;
}

/** Ordre d'attribution : à l'avant, puis à l'arrière, le milieu en dernier. */
const SEAT_POSITIONS = ['front', 'rear-left', 'rear-right', 'rear-middle'] as const;

/** Voiture vue de dessus, avant en haut : places prises, libres et non proposées. */
@Component({
  selector: 'app-seat-map',
  templateUrl: './seat-map.html',
  styleUrl: './seat-map.css',
  host: { role: 'img', '[attr.aria-label]': 'label()' },
})
export class SeatMap {
  readonly seats = input.required<number>();
  readonly taken = input.required<number>();

  protected readonly cells = computed<Seat[]>(() =>
    SEAT_POSITIONS.map((position, index) => ({ position, state: this.stateOf(index) })),
  );
  protected readonly label = computed(
    () => `Places occupées : ${this.taken()} sur ${this.seats()}`,
  );

  private stateOf(index: number): SeatState {
    if (index >= this.seats()) {
      return 'unavailable';
    }
    return index < this.taken() ? 'taken' : 'free';
  }
}

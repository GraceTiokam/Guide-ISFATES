import { Injectable } from '@angular/core';
import { Observable, Subject, concat, map, of, switchMap, timer } from 'rxjs';

const DISPLAY_MS = 5_000;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly requests = new Subject<string | null>();

  /**
   * Message à afficher, puis `null` après quelques secondes.
   * switchMap annule le minuteur précédent quand un nouveau message arrive.
   */
  readonly message$: Observable<string | null> = this.requests.pipe(
    switchMap((message) =>
      message ? concat(of(message), timer(DISPLAY_MS).pipe(map(() => null))) : of(null),
    ),
  );

  show(message: string): void {
    this.requests.next(message);
  }

  dismiss(): void {
    this.requests.next(null);
  }
}

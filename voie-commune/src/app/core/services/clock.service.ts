import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, timer } from 'rxjs';

const REFRESH_MS = 30_000;

/** Heure courante, rafraîchie régulièrement pour toute l'application. */
@Injectable({ providedIn: 'root' })
export class ClockService {
  readonly now = toSignal(timer(0, REFRESH_MS).pipe(map(() => new Date())), {
    initialValue: new Date(),
  });
}

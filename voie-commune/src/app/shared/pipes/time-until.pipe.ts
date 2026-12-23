import { Pipe, PipeTransform } from '@angular/core';
import { toDayString } from '../../core/utils/date.utils';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Délai avant un départ : « dans 40 minutes », « demain », « dans 3 jours ».
 *
 * `now` est un paramètre et non un `new Date()` interne : le pipe reste pur,
 * donc Angular ne le recalcule que si le départ ou l'heure transmise change.
 */
@Pipe({ name: 'timeUntil' })
export class TimeUntilPipe implements PipeTransform {
  private readonly formatter = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });

  transform(departure: string, now: Date): string {
    const target = new Date(departure);
    const remaining = target.getTime() - now.getTime();
    if (remaining <= 0) {
      return 'déjà parti';
    }

    const days = this.calendarDaysBetween(now, target);
    if (days > 0) {
      return this.formatter.format(days, 'day');
    }
    return remaining < HOUR
      ? this.formatter.format(Math.ceil(remaining / MINUTE), 'minute')
      : this.formatter.format(Math.round(remaining / HOUR), 'hour');
  }

  /** Compte les minuits franchis : 23 h → 7 h, c'est « demain ». */
  private calendarDaysBetween(from: Date, to: Date): number {
    // Minuit UTC des deux jours, pour ignorer les changements d'heure.
    return (Date.parse(toDayString(to)) - Date.parse(toDayString(from))) / DAY;
  }
}

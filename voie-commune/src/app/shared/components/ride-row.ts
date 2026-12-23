import { CurrencyPipe, DatePipe, I18nPluralPipe } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { findRoadLink } from '../../core/data/cities.data';
import { CURRENT_USER } from '../../core/data/current-user';
import { Ride } from '../../core/models/ride.model';
import { ClockService } from '../../core/services/clock.service';
import { arrivalOf, bookingStatus, seatsLeft } from '../../core/utils/ride.rules';
import { ConfirmClickDirective } from '../directives/confirm-click.directive';
import { TimeUntilPipe } from '../pipes/time-until.pipe';
import { CityLabel } from './city-label';
import { SeatMap } from './seat-map';

/** Un trajet dans une liste. Signale les intentions au parent, sans modifier les données. */
@Component({
  selector: 'app-ride-row',
  imports: [
    CityLabel,
    ConfirmClickDirective,
    CurrencyPipe,
    DatePipe,
    I18nPluralPipe,
    RouterLink,
    SeatMap,
    TimeUntilPipe,
  ],
  templateUrl: './ride-row.html',
  styleUrl: './ride-row.css',
})
export class RideRow {
  readonly ride = input.required<Ride>();
  /** Utile hors d'une liste déjà regroupée par jour. */
  readonly showDate = input(false);

  readonly book = output<string>();
  readonly cancelBooking = output<string>();

  protected readonly now = inject(ClockService).now;
  protected readonly status = computed(() => bookingStatus(this.ride(), CURRENT_USER));
  protected readonly seatsLeft = computed(() => seatsLeft(this.ride()));
  protected readonly arrival = computed(() => arrivalOf(this.ride()));
  protected readonly roads = computed(
    () => findRoadLink(this.ride().from, this.ride().to)?.roads ?? [],
  );

  protected readonly seatLabels = {
    '=0': 'Complet',
    '=1': '1 place libre',
    other: '# places libres',
  };
}

import { CurrencyPipe, DatePipe, I18nPluralPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { getCity } from '../../core/data/cities.data';
import { CURRENT_USER } from '../../core/data/current-user';
import { ClockService } from '../../core/services/clock.service';
import { RideService } from '../../core/services/ride.service';
import { arrivalOf, bookingStatus, seatsLeft } from '../../core/utils/ride.rules';
import { EmptyState } from '../../shared/components/empty-state';
import { RouteSign } from '../../shared/components/route-sign';
import { SeatMap } from '../../shared/components/seat-map';
import { ConfirmClickDirective } from '../../shared/directives/confirm-click.directive';
import { TimeUntilPipe } from '../../shared/pipes/time-until.pipe';

@Component({
  selector: 'app-ride-detail-page',
  imports: [
    ConfirmClickDirective,
    CurrencyPipe,
    DatePipe,
    EmptyState,
    I18nPluralPipe,
    RouteSign,
    RouterLink,
    SeatMap,
    TimeUntilPipe,
  ],
  templateUrl: './ride-detail-page.html',
  styleUrl: './ride-detail-page.css',
})
export class RideDetailPage {
  /** Paramètre `:id` de la route. */
  readonly id = input.required<string>();

  protected readonly rideService = inject(RideService);
  protected readonly now = inject(ClockService).now;
  private readonly router = inject(Router);

  protected readonly user = CURRENT_USER;
  protected readonly ride = computed(() => this.rideService.find(this.id()));

  /** Valeurs dérivées du trajet, réunies pour garder un gabarit sans calcul. */
  protected readonly details = computed(() => {
    const ride = this.ride();
    return (
      ride && {
        status: bookingStatus(ride, CURRENT_USER),
        seatsLeft: seatsLeft(ride),
        arrival: arrivalOf(ride),
        destination: getCity(ride.to).name,
        hasLeft: new Date(ride.departure) <= this.now(),
      }
    );
  });

  protected readonly seatLabels = {
    '=0': 'Voiture complète',
    '=1': '1 place libre',
    other: '# places libres',
  };

  protected remove(): void {
    this.rideService.remove(this.id());
    this.router.navigate(['/mes-trajets']);
  }
}

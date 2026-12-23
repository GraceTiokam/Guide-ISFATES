import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RideService } from '../../core/services/ride.service';
import { EmptyState } from '../../shared/components/empty-state';
import { RideRow } from '../../shared/components/ride-row';

@Component({
  selector: 'app-my-rides-page',
  imports: [CurrencyPipe, EmptyState, RideRow, RouterLink],
  templateUrl: './my-rides-page.html',
  styleUrl: './my-rides-page.css',
})
export class MyRidesPage {
  protected readonly rideService = inject(RideService);

  protected readonly toReceive = computed(() =>
    this.rideService.asDriver().reduce((sum, ride) => sum + ride.price * ride.passengers.length, 0),
  );
  protected readonly toPay = computed(() =>
    this.rideService.asPassenger().reduce((sum, ride) => sum + ride.price, 0),
  );
}

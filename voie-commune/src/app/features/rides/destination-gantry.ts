import { Component, computed, input, output } from '@angular/core';
import { CITIES } from '../../core/data/cities.data';
import { CityId } from '../../core/models/city.model';
import { Ride } from '../../core/models/ride.model';
import { CityLabel } from '../../shared/components/city-label';

/** Portique autoroutier : un panneau par destination, qui sert de filtre. */
@Component({
  selector: 'app-destination-gantry',
  imports: [CityLabel],
  templateUrl: './destination-gantry.html',
  styleUrl: './destination-gantry.css',
})
export class DestinationGantry {
  readonly rides = input.required<readonly Ride[]>();
  readonly selected = input<CityId | ''>('');

  readonly selectedChange = output<CityId | ''>();

  protected readonly destinations = computed(() =>
    CITIES.map(({ id }) => ({
      id,
      rideCount: this.rides().filter((ride) => ride.to === id).length,
    })),
  );
}

import { Component, input, output } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject, debounceTime, filter } from 'rxjs';
import { CITIES, isCityId } from '../../core/data/cities.data';
import { CityId } from '../../core/models/city.model';
import { RideFilters } from '../../core/models/ride.model';

const TYPING_PAUSE_MS = 250;

@Component({
  selector: 'app-ride-filter-bar',
  templateUrl: './ride-filter-bar.html',
  styleUrl: './ride-filter-bar.css',
})
export class RideFilterBar {
  readonly filters = input.required<RideFilters>();

  readonly fromChange = output<CityId | ''>();
  readonly onlyFreeChange = output<boolean>();

  /** Frappe brute ; la page n'est prévenue qu'après une courte pause. */
  protected readonly typedText = new Subject<string>();
  readonly textChange = outputFromObservable(
    this.typedText.pipe(
      debounceTime(TYPING_PAUSE_MS),
      filter((text) => text !== this.filters().text),
    ),
  );

  protected readonly cities = CITIES;

  protected selectFrom(value: string): void {
    this.fromChange.emit(isCityId(value) ? value : '');
  }
}

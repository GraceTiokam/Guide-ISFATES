import { Component, computed, input } from '@angular/core';
import { getCity } from '../../core/data/cities.data';
import { CityId, CountryCode } from '../../core/models/city.model';

const COUNTRY_NAMES: Record<CountryCode, string> = {
  F: 'France',
  D: 'Allemagne',
  L: 'Luxembourg',
};

/** Nom de ville suivi de l'ovale de nationalité. */
@Component({
  selector: 'app-city-label',
  templateUrl: './city-label.html',
  styleUrl: './city-label.css',
})
export class CityLabel {
  readonly cityId = input.required<CityId>();

  protected readonly city = computed(() => getCity(this.cityId()));
  protected readonly countryName = computed(() => COUNTRY_NAMES[this.city().country]);
}

import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { findRoadLink } from '../../core/data/cities.data';
import { CityId } from '../../core/models/city.model';
import { DurationPipe } from '../pipes/duration.pipe';
import { CityLabel } from './city-label';

/**
 * Panneau récapitulatif d'un trajet. Accepte des données incomplètes, car il
 * sert aussi d'aperçu pendant la saisie du formulaire.
 */
@Component({
  selector: 'app-route-sign',
  imports: [CityLabel, DatePipe, DecimalPipe, DurationPipe],
  templateUrl: './route-sign.html',
  styleUrl: './route-sign.css',
  host: { class: 'sign' },
})
export class RouteSign {
  readonly from = input.required<CityId | ''>();
  readonly to = input.required<CityId | ''>();
  readonly departure = input<string | null>(null);

  protected readonly link = computed(() => findRoadLink(this.from(), this.to()));
}

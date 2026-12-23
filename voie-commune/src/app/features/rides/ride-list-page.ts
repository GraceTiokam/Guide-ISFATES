import { DatePipe, I18nPluralPipe } from '@angular/common';
import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { Params, Router, RouterLink } from '@angular/router';
import { isCityId } from '../../core/data/cities.data';
import { CityId } from '../../core/models/city.model';
import { RideFilters } from '../../core/models/ride.model';
import { RideService } from '../../core/services/ride.service';
import { filterRides, groupByDay } from '../../core/utils/ride.rules';
import { EmptyState } from '../../shared/components/empty-state';
import { RideRow } from '../../shared/components/ride-row';
import { DestinationGantry } from './destination-gantry';
import { RideFilterBar } from './ride-filter-bar';

const toCityFilter = (value: unknown): CityId | '' => (isCityId(value) ? value : '');
const toText = (value: string | undefined): string => value ?? '';

/**
 * Les filtres vivent dans l'URL (?vers=metz&libres=true) : la recherche se
 * partage par lien et survit à un aller-retour vers le détail d'un trajet.
 */
@Component({
  selector: 'app-ride-list-page',
  imports: [
    DatePipe,
    DestinationGantry,
    EmptyState,
    I18nPluralPipe,
    RideFilterBar,
    RideRow,
    RouterLink,
  ],
  templateUrl: './ride-list-page.html',
  styleUrl: './ride-list-page.css',
})
export class RideListPage {
  readonly de = input('', { transform: toCityFilter });
  readonly vers = input('', { transform: toCityFilter });
  readonly q = input('', { transform: toText });
  readonly libres = input(false, { transform: booleanAttribute });

  protected readonly rideService = inject(RideService);
  private readonly router = inject(Router);

  protected readonly filters = computed<RideFilters>(() => ({
    from: this.de(),
    to: this.vers(),
    text: this.q(),
    onlyFree: this.libres(),
  }));

  /** Tous les filtres sauf la destination : base des compteurs du portique. */
  protected readonly ridesToAnywhere = computed(() =>
    filterRides(this.rideService.upcoming(), { ...this.filters(), to: '' }),
  );
  protected readonly results = computed(() =>
    filterRides(this.rideService.upcoming(), this.filters()),
  );
  protected readonly days = computed(() => groupByDay(this.results()));

  protected readonly resultLabels = {
    '=0': 'Aucun trajet',
    '=1': '1 trajet à venir',
    other: '# trajets à venir',
  };

  protected updateQuery(changes: Params): void {
    this.router.navigate([], {
      // `null` retire le paramètre de l'URL au lieu de le laisser vide.
      queryParams: Object.fromEntries(
        Object.entries(changes).map(([key, value]) => [key, value || null]),
      ),
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected clearFilters(): void {
    this.updateQuery({ de: null, vers: null, q: null, libres: null });
  }
}

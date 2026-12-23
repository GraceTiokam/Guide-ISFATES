import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { FormField, FormRoot, form } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { CITIES } from '../../core/data/cities.data';
import { CURRENT_USER } from '../../core/data/current-user';
import { ClockService } from '../../core/services/clock.service';
import { RideService } from '../../core/services/ride.service';
import { maxPrice } from '../../core/utils/ride.rules';
import { EmptyState } from '../../shared/components/empty-state';
import { RouteSign } from '../../shared/components/route-sign';
import { FieldAriaDirective } from './field-aria.directive';
import { FormRow } from './form-row';
import { RideFormModel, toFormModel, toRideDraft } from './ride-form.model';
import { rideFormSchema } from './ride-form.schema';
import { SeatPicker } from './seat-picker';

/** Publication (sans `id`) ou modification (avec `id`) d'un trajet. */
@Component({
  selector: 'app-ride-form-page',
  imports: [
    EmptyState,
    FieldAriaDirective,
    FormField,
    FormRoot,
    FormRow,
    RouteSign,
    RouterLink,
    SeatPicker,
  ],
  templateUrl: './ride-form-page.html',
  styleUrl: './ride-form-page.css',
})
export class RideFormPage {
  /** Paramètre `:id` de la route, absent pour une publication. */
  readonly id = input<string>();

  private readonly rideService = inject(RideService);
  private readonly router = inject(Router);
  private readonly now = inject(ClockService).now;

  protected readonly cities = CITIES;

  /** Trajet à modifier : seul son conducteur y a accès. */
  private readonly editedRide = computed(() => {
    const ride = this.rideService.find(this.id() ?? '');
    return ride?.driver === CURRENT_USER ? ride : undefined;
  });
  protected readonly isEditing = computed(() => this.id() !== undefined);
  protected readonly canEdit = computed(() => !this.isEditing() || !!this.editedRide());
  protected readonly bookedSeats = computed(() => this.editedRide()?.passengers.length ?? 0);

  /** Modèle du formulaire : modifiable, et réinitialisé si l'on change de trajet. */
  private readonly model = linkedSignal<RideFormModel>(() => toFormModel(this.editedRide()));

  protected readonly rideForm = form(
    this.model,
    rideFormSchema({ now: this.now, bookedSeats: this.bookedSeats }),
    {
      submission: {
        action: async () => this.save(),
        onInvalid: (field) => field().errorSummary()[0]?.fieldTree().focusBoundControl(),
      },
    },
  );

  /** Aperçu : suit la saisie en direct, puisque le formulaire écrit dans `model`. */
  protected readonly previewDeparture = computed(() => {
    const { date, time } = this.model();
    return date && time ? `${date}T${time}` : null;
  });
  protected readonly priceHint = computed(() => {
    const limit = maxPrice(this.model().from, this.model().to);
    return limit ? `Jusqu’à ${limit} € sur ce parcours.` : 'Le plafond dépend du parcours.';
  });

  private save(): void {
    const draft = toRideDraft(this.model());
    if (!draft) {
      return;
    }
    const ride = this.editedRide();
    if (ride) {
      this.rideService.update(ride.id, draft);
    } else {
      this.rideService.publish(draft);
    }
    this.router.navigate(['/mes-trajets']);
  }
}

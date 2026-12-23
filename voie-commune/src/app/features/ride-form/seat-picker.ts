import { Component, ElementRef, input, model, viewChild } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { SeatMap } from '../../shared/components/seat-map';

/**
 * Contrôle personnalisé pour Signal Forms. L'interface FormValueControl impose
 * le signal `value` ; `min` et `max` sont alimentés par les règles du schéma.
 */
@Component({
  selector: 'app-seat-picker',
  imports: [SeatMap],
  templateUrl: './seat-picker.html',
  styleUrl: './seat-picker.css',
})
export class SeatPicker implements FormValueControl<number> {
  readonly value = model(1);
  readonly min = input<number | undefined>();
  readonly max = input<number | undefined>();
  /** Places déjà réservées, affichées sur le plan. */
  readonly taken = input(0);

  private readonly addButton = viewChild.required<ElementRef<HTMLButtonElement>>('add');

  /** Appelée par Signal Forms pour diriger l'utilisateur vers une erreur. */
  focus(options?: FocusOptions): void {
    this.addButton().nativeElement.focus(options);
  }

  protected step(change: 1 | -1): void {
    this.value.update((seats) => seats + change);
  }
}

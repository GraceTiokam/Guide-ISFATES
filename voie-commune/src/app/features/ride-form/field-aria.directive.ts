import { Directive, computed, inject } from '@angular/core';
import { FormField } from '@angular/forms/signals';

/**
 * Relie chaque champ à son message (voir FormRow) pour les lecteurs d'écran.
 * S'applique d'elle-même à tout élément `[formField]` doté d'un id.
 */
@Directive({
  selector: '[formField][id]',
  host: {
    '[attr.aria-invalid]': 'showsError()',
    '[attr.aria-describedby]': 'messageId',
  },
})
export class FieldAriaDirective {
  private readonly formField = inject<FormField<unknown>>(FormField);

  protected readonly messageId = `${this.formField.element.id}-message`;
  protected readonly showsError = computed(() => {
    const state = this.formField.state();
    return state.touched() && state.invalid();
  });
}

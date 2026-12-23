import { Component, input } from '@angular/core';

/** Partie de l'état d'un champ Signal Forms dont l'affichage a besoin. */
interface FieldFeedback {
  touched(): boolean;
  errors(): readonly { readonly message?: string }[];
}

/** Habille un champ : libellé, contrôle projeté, puis aide ou première erreur. */
@Component({
  selector: 'app-form-row',
  templateUrl: './form-row.html',
  styleUrl: './form-row.css',
})
export class FormRow {
  readonly label = input.required<string>();
  readonly controlId = input.required<string>();
  readonly field = input.required<() => FieldFeedback>();
  readonly hint = input('');
}

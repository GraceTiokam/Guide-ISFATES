import { Component, input } from '@angular/core';

/** Message d'orientation ; le texte et l'action sont projetés par le parent. */
@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css',
})
export class EmptyState {
  readonly title = input.required<string>();
}

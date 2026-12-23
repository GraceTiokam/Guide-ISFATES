import { Component, input } from '@angular/core';
import { Espece } from '../../../core/models/espece.model';
import { PhotoEspeceComponent } from '../photo-espece/photo-espece.component';

@Component({
  selector: 'app-ligne-espece',
  imports: [PhotoEspeceComponent],
  template: `
    <app-photo-espece [url]="espece().photoUrl" [groupe]="espece().groupe" />
    <span class="noms">
      <strong>{{ espece().nom }}</strong>
      <span class="nom-latin">{{ espece().nomLatin }}</span>
    </span>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: var(--e3);
      min-width: 0;
      text-align: left;
    }

    app-photo-espece {
      flex: 0 0 56px;
      --onglet-largeur: 6px;
    }

    .noms {
      display: grid;
      min-width: 0;
      line-height: 1.3;
      overflow-wrap: anywhere;
    }
  `,
})
export class LigneEspeceComponent {
  readonly espece = input.required<Espece>();
}

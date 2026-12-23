import { Component, computed, input } from '@angular/core';
import { CleGroupe, trouverGroupe } from '../../../core/models/groupe.model';
import { PhotoSecoursDirective } from '../../directives/photo-secours.directive';

/** Photo cadrée, marquée sur la tranche par l'onglet de couleur de son groupe. */
@Component({
  selector: 'app-photo-espece',
  imports: [PhotoSecoursDirective],
  template: `
    @if (url(); as adresse) {
      <img appPhotoSecours [src]="adresse" [alt]="alt()" loading="lazy" decoding="async" />
    }
    <span class="onglet" [style.background]="couleur()">
      <span class="hors-ecran">{{ nomGroupe() }}</span>
    </span>
  `,
  styleUrl: './photo-espece.component.scss',
})
export class PhotoEspeceComponent {
  readonly url = input.required<string | null>();
  readonly groupe = input.required<CleGroupe>();
  readonly alt = input('');

  readonly couleur = computed(() => `var(--groupe-${this.groupe()})`);
  readonly nomGroupe = computed(() => trouverGroupe(this.groupe()).nom);
}

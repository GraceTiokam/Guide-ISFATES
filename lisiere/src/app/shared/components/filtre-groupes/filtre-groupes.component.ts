import { Component, model } from '@angular/core';
import { CleGroupe, GROUPES } from '../../../core/models/groupe.model';

/** Filtre par groupe d'espèces, à liaison bidirectionnelle : `[(groupe)]="groupe"`. */
@Component({
  selector: 'app-filtre-groupes',
  template: `
    <div class="bande" role="group" aria-label="Filtrer par groupe d’espèces">
      <button type="button" [attr.aria-pressed]="groupe() === null" (click)="groupe.set(null)">
        Toutes
      </button>
      @for (g of groupes; track g.cle) {
        <button
          type="button"
          [style.--couleur]="'var(--groupe-' + g.cle + ')'"
          [attr.aria-pressed]="groupe() === g.cle"
          (click)="basculer(g.cle)"
        >
          {{ g.nom }}
        </button>
      }
    </div>
  `,
  styleUrl: './filtre-groupes.component.scss',
})
export class FiltreGroupesComponent {
  readonly groupe = model<CleGroupe | null>(null);
  readonly groupes = GROUPES;

  basculer(cle: CleGroupe): void {
    this.groupe.update((actuel) => (actuel === cle ? null : cle));
  }
}

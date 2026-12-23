import { Directive, input } from '@angular/core';

import { CodePays } from '../models/pays.model';

/**
 * Donne à un élément la couleur de son pays, via la variable CSS --couleur-pays.
 * Exemple : <span class="etiquette" [appCouleurPays]="demarche.pays">FR</span>
 */
@Directive({
  selector: '[appCouleurPays]',
  host: { '[style.--couleur-pays]': '"var(--pays-" + appCouleurPays().toLowerCase() + ")"' },
})
export class CouleurPaysDirective {
  readonly appCouleurPays = input.required<CodePays>();
}

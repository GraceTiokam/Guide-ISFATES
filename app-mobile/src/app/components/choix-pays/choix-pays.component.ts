import { Component, inject } from '@angular/core';
import { IonLabel, IonSegment, IonSegmentButton } from '@ionic/angular/standalone';

import { CodePays, LISTE_PAYS } from '../../models/pays.model';
import { PaysService } from '../../services/pays.service';

/** Sélecteur France / Allemagne / Luxembourg, commun à tous les onglets. */
@Component({
  selector: 'app-choix-pays',
  imports: [IonLabel, IonSegment, IonSegmentButton],
  templateUrl: './choix-pays.component.html',
  styleUrl: './choix-pays.component.scss',
})
export class ChoixPaysComponent {
  protected readonly paysService = inject(PaysService);
  protected readonly listePays = LISTE_PAYS;

  protected choisir(evenement: CustomEvent): void {
    this.paysService.choisir(evenement.detail.value as CodePays);
  }
}

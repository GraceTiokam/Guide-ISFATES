import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { alertCircleOutline, chevronForward, trashOutline } from 'ionicons/icons';

import { Echeance } from '../../models/echeance.model';
import { JourFerie } from '../../models/jour-ferie.model';
import { JoursRestantsPipe } from '../../pipes/jours-restants.pipe';

@Component({
  selector: 'app-carte-echeance',
  imports: [DatePipe, IonButton, IonIcon, JoursRestantsPipe, RouterLink],
  templateUrl: './carte-echeance.component.html',
  styleUrl: './carte-echeance.component.scss',
})
export class CarteEcheanceComponent {
  readonly echeance = input.required<Echeance>();
  /** Jour férié tombant le même jour : les bureaux seront fermés. */
  readonly jourFerie = input<JourFerie>();
  readonly supprimer = output<Echeance>();

  constructor() {
    addIcons({ alertCircleOutline, chevronForward, trashOutline });
  }
}

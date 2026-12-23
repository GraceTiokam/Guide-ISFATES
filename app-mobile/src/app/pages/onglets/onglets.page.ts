import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  checkboxOutline,
  helpCircleOutline,
  homeOutline,
  locationOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-onglets',
  imports: [IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
  templateUrl: './onglets.page.html',
  styleUrl: './onglets.page.scss',
})
export class OngletsPage {
  protected readonly onglets = [
    { chemin: 'accueil', libelle: 'Accueil', icone: 'home-outline' },
    { chemin: 'demarches', libelle: 'Démarches', icone: 'checkbox-outline' },
    { chemin: 'lieux', libelle: 'Lieux', icone: 'location-outline' },
    { chemin: 'agenda', libelle: 'Agenda', icone: 'calendar-outline' },
    { chemin: 'aide', libelle: 'Aide', icone: 'help-circle-outline' },
  ];

  constructor() {
    addIcons({ calendarOutline, checkboxOutline, helpCircleOutline, homeOutline, locationOutline });
  }
}

import { Component } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { bookOutline, compassOutline, searchOutline } from 'ionicons/icons';

@Component({
  selector: 'app-onglets',
  imports: [IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs],
  template: `
    <ion-tabs class="onglets">
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="autour" href="/autour">
          <ion-icon name="compass-outline" aria-hidden="true" />
          <ion-label>Autour</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="recherche" href="/recherche">
          <ion-icon name="search-outline" aria-hidden="true" />
          <ion-label>Rechercher</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="carnet" href="/carnet">
          <ion-icon name="book-outline" aria-hidden="true" />
          <ion-label>Carnet</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  styleUrl: './onglets.page.scss',
})
export class OngletsPage {
  constructor() {
    addIcons({ bookOutline, compassOutline, searchOutline });
  }
}

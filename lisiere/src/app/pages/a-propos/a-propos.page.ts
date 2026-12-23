import { Component } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-a-propos',
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button defaultHref="/autour" aria-label="Retour" />
        </ion-buttons>
        <ion-title>À propos</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="page page--lecture">
        <h1>D’où viennent les données</h1>
        <p>
          Les espèces, les photos et les signalements proviennent d’<a
            href="https://www.inaturalist.org"
            target="_blank"
            rel="noopener"
            >iNaturalist</a
          >, une base alimentée par des naturalistes amateurs et professionnels. Lisière ne montre
          que les observations dont l’espèce a été confirmée par la communauté.
        </p>
        <p>
          Une espèce absente de la liste peut très bien vivre près de vous : elle n’a simplement pas
          été signalée. Ne cueillez et ne consommez rien sur la seule foi d’une photo.
        </p>
        <p>
          La recherche de communes utilise le géocodage d’<a
            href="https://open-meteo.com"
            target="_blank"
            rel="noopener"
            >Open-Meteo</a
          >, à partir de GeoNames.
        </p>
        <h2>Vos données</h2>
        <p>
          Votre carnet et vos photos restent sur cet appareil. Pour afficher les espèces proches,
          l’application envoie à iNaturalist les coordonnées du lieu consulté, sans autre
          information.
        </p>
      </div>
    </ion-content>
  `,
  styles: `
    .page {
      display: grid;
      gap: var(--e4);
    }

    h2 {
      margin-top: var(--e3);
    }
  `,
})
export class AProposPage {}

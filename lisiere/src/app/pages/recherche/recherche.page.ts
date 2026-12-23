import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { Espece } from '../../core/models/espece.model';
import { RechercheEspeceComponent } from '../../shared/components/recherche-espece/recherche-espece.component';

@Component({
  selector: 'app-recherche',
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, RechercheEspeceComponent],
  template: `
    <ion-header>
      <ion-toolbar><ion-title>Rechercher</ion-title></ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="page page--lecture">
        <h1>Trouver une espèce</h1>
        <app-recherche-espece (choisie)="ouvrir($event)" />
      </div>
    </ion-content>
  `,
})
export class RecherchePage {
  private readonly router = inject(Router);

  ouvrir(espece: Espece): void {
    void this.router.navigate(['/recherche/espece', espece.id]);
  }
}

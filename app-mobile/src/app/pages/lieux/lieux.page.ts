import { Component, computed, inject, signal } from '@angular/core';
import {
  IonButton,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  briefcaseOutline,
  bus,
  cartOutline,
  leafOutline,
  locate,
  navigateOutline,
  schoolOutline,
} from 'ionicons/icons';

import { ChoixPaysComponent } from '../../components/choix-pays/choix-pays.component';
import { CategorieLieu, Lieu } from '../../models/lieu.model';
import { DistancePipe } from '../../pipes/distance.pipe';
import { GeolocalisationService } from '../../services/geolocalisation.service';
import { LieuxService } from '../../services/lieux.service';

const URL_ITINERAIRE = 'https://www.google.com/maps/dir/?api=1&destination=';

@Component({
  selector: 'app-lieux',
  imports: [
    ChoixPaysComponent,
    DistancePipe,
    IonButton,
    IonChip,
    IonContent,
    IonHeader,
    IonIcon,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './lieux.page.html',
  styleUrl: './lieux.page.scss',
})
export class LieuxPage {
  protected readonly geolocalisation = inject(GeolocalisationService);
  private readonly lieuxService = inject(LieuxService);

  protected readonly categories: { code: CategorieLieu; libelle: string; icone: string }[] = [
    { code: 'campus', libelle: 'Campus', icone: 'school-outline' },
    { code: 'administration', libelle: 'Administration', icone: 'briefcase-outline' },
    { code: 'transport', libelle: 'Transport', icone: 'bus' },
    { code: 'courses', libelle: 'Courses', icone: 'cart-outline' },
    { code: 'loisirs', libelle: 'Loisirs', icone: 'leaf-outline' },
  ];

  /** Catégorie affichée, ou null pour toutes. */
  protected readonly categorie = signal<CategorieLieu | null>(null);
  protected readonly lieux = computed(() => {
    const categorie = this.categorie();
    return this.lieuxService
      .lieuxDuPays()
      .filter((lieu) => categorie === null || lieu.categorie === categorie);
  });

  constructor() {
    addIcons({
      alertCircleOutline,
      briefcaseOutline,
      bus,
      cartOutline,
      leafOutline,
      locate,
      navigateOutline,
      schoolOutline,
    });
  }

  protected basculerCategorie(code: CategorieLieu): void {
    this.categorie.update((actuelle) => (actuelle === code ? null : code));
  }

  protected icone(lieu: Lieu): string {
    return this.categories.find(({ code }) => code === lieu.categorie)?.icone ?? '';
  }

  protected lienItineraire(lieu: Lieu): string {
    return URL_ITINERAIRE + encodeURIComponent(`${lieu.nom}, ${lieu.adresse}`);
  }
}

import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonItem,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowUndoOutline, checkmark, openOutline } from 'ionicons/icons';

import { CouleurPaysDirective } from '../../directives/couleur-pays.directive';
import { trouverPays } from '../../models/pays.model';
import { DemarchesService } from '../../services/demarches.service';

@Component({
  selector: 'app-demarche-detail',
  imports: [
    CouleurPaysDirective,
    IonBackButton,
    IonButton,
    IonButtons,
    IonCheckbox,
    IonContent,
    IonFooter,
    IonHeader,
    IonIcon,
    IonItem,
    IonList,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './demarche-detail.page.html',
  styleUrl: './demarche-detail.page.scss',
})
export class DemarcheDetailPage {
  protected readonly demarchesService = inject(DemarchesService);
  protected readonly trouverPays = trouverPays;
  private readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';

  protected readonly demarche = computed(() => this.demarchesService.trouver(this.id));
  protected readonly suivi = computed(() => this.demarchesService.suivi(this.id));

  constructor() {
    addIcons({ arrowUndoOutline, checkmark, openOutline });
  }
}

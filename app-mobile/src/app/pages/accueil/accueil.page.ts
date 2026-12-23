import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonProgressBar,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';

import { ChoixPaysComponent } from '../../components/choix-pays/choix-pays.component';
import { JoursRestantsPipe } from '../../pipes/jours-restants.pipe';
import { DemarchesService } from '../../services/demarches.service';
import { EcheancesService } from '../../services/echeances.service';
import { JoursFeriesService } from '../../services/jours-feries.service';
import { PaysService } from '../../services/pays.service';

const NOMBRE_DEMARCHES_AFFICHEES = 3;

@Component({
  selector: 'app-accueil',
  imports: [
    ChoixPaysComponent,
    DatePipe,
    IonButton,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonProgressBar,
    IonTitle,
    IonToolbar,
    JoursRestantsPipe,
    RouterLink,
  ],
  templateUrl: './accueil.page.html',
  styleUrl: './accueil.page.scss',
})
export class AccueilPage {
  protected readonly demarchesService = inject(DemarchesService);
  protected readonly pays = inject(PaysService).pays;
  private readonly echeancesService = inject(EcheancesService);
  private readonly joursFeriesService = inject(JoursFeriesService);

  protected readonly prochaineEcheance = computed(() => this.echeancesService.aVenir().at(0));
  protected readonly prochainFerie = computed(() => this.joursFeriesService.aVenir().at(0));
  protected readonly aFaire = computed(() =>
    this.demarchesService.demarchesRestantes().slice(0, NOMBRE_DEMARCHES_AFFICHEES),
  );
  protected readonly avancement = computed(() => {
    const total = this.demarchesService.demarchesDuPays().length;
    return total ? this.demarchesService.nombreTerminees() / total : 0;
  });
}

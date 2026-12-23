import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ModalController,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, cloudOfflineOutline } from 'ionicons/icons';

import { CarteEcheanceComponent } from '../../components/carte-echeance/carte-echeance.component';
import { ChoixPaysComponent } from '../../components/choix-pays/choix-pays.component';
import { Echeance } from '../../models/echeance.model';
import { JoursRestantsPipe } from '../../pipes/jours-restants.pipe';
import { EcheancesService } from '../../services/echeances.service';
import { JoursFeriesService } from '../../services/jours-feries.service';
import { FormulaireEcheancePage } from '../formulaire-echeance/formulaire-echeance.page';

type VueAgenda = 'echeances' | 'feries';

@Component({
  selector: 'app-agenda',
  imports: [
    CarteEcheanceComponent,
    ChoixPaysComponent,
    DatePipe,
    IonButton,
    IonContent,
    IonFab,
    IonFabButton,
    IonHeader,
    IonIcon,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonTitle,
    IonToolbar,
    JoursRestantsPipe,
  ],
  templateUrl: './agenda.page.html',
  styleUrl: './agenda.page.scss',
})
export class AgendaPage {
  protected readonly echeancesService = inject(EcheancesService);
  protected readonly joursFeriesService = inject(JoursFeriesService);
  private readonly modales = inject(ModalController);
  private readonly toasts = inject(ToastController);
  private readonly route = inject(ActivatedRoute);

  protected readonly vue = signal<VueAgenda>('echeances');

  constructor() {
    addIcons({ add, cloudOfflineOutline });
  }

  /** L’accueil ouvre directement les jours fériés avec ?vue=feries. */
  ionViewWillEnter(): void {
    const vue = this.route.snapshot.queryParamMap.get('vue');
    this.vue.set(vue === 'feries' ? 'feries' : 'echeances');
  }

  protected changerVue(evenement: CustomEvent): void {
    this.vue.set(evenement.detail.value as VueAgenda);
  }

  protected async ouvrirFormulaire(): Promise<void> {
    const modale = await this.modales.create({ component: FormulaireEcheancePage });
    await modale.present();
  }

  protected async supprimer(echeance: Echeance): Promise<void> {
    this.echeancesService.supprimer(echeance.id);
    const toast = await this.toasts.create({
      message: 'Échéance supprimée.',
      duration: 5000,
      position: 'bottom',
      buttons: [{ text: 'Annuler', handler: () => this.echeancesService.retablir(echeance) }],
    });
    await toast.present();
  }
}

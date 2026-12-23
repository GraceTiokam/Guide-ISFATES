import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { alertCircleOutline } from 'ionicons/icons';

import { NouvelleEcheance } from '../../models/echeance.model';
import { JourFerie } from '../../models/jour-ferie.model';
import { LISTE_PAYS } from '../../models/pays.model';
import { EcheancesService } from '../../services/echeances.service';
import { JoursFeriesService } from '../../services/jours-feries.service';
import { PaysService } from '../../services/pays.service';
import { aujourdhui } from '../../utils/dates';

/** Fenêtre d’ajout d’une échéance personnelle, par exemple un rendez-vous. */
@Component({
  selector: 'app-formulaire-echeance',
  imports: [
    FormsModule,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './formulaire-echeance.page.html',
  styleUrl: './formulaire-echeance.page.scss',
})
export class FormulaireEcheancePage {
  private readonly modales = inject(ModalController);
  private readonly echeancesService = inject(EcheancesService);
  private readonly joursFeriesService = inject(JoursFeriesService);
  private readonly paysService = inject(PaysService);

  protected readonly listePays = LISTE_PAYS;
  protected readonly dateMinimale = aujourdhui();
  protected readonly saisie: NouvelleEcheance = {
    titre: '',
    date: '',
    pays: this.paysService.code(),
  };

  constructor() {
    addIcons({ alertCircleOutline });
  }

  protected get estValide(): boolean {
    return this.saisie.titre.trim() !== '' && this.saisie.date >= this.dateMinimale;
  }

  protected get jourFerie(): JourFerie | undefined {
    return this.joursFeriesService.trouver(this.saisie.date, [this.saisie.pays]);
  }

  protected enregistrer(): void {
    if (!this.estValide) {
      return;
    }
    this.echeancesService.ajouter(this.saisie);
    // L’agenda affiche le pays de l’échéance, pour que l’étudiant la voie tout de suite.
    this.paysService.choisir(this.saisie.pays);
    this.fermer();
  }

  protected fermer(): void {
    void this.modales.dismiss();
  }
}

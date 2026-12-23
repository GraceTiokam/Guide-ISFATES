import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  IonAccordion,
  IonAccordionGroup,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { callOutline, mailOutline } from 'ionicons/icons';

import { ChoixPaysComponent } from '../../components/choix-pays/choix-pays.component';
import { Aide } from '../../models/aide.model';
import { DonneesService } from '../../services/donnees.service';
import { PaysService } from '../../services/pays.service';

const AIDE_VIDE: Aide = { questions: [], contacts: [], glossaire: [] };

@Component({
  selector: 'app-aide',
  imports: [
    ChoixPaysComponent,
    IonAccordion,
    IonAccordionGroup,
    IonButton,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonTitle,
    IonToolbar,
  ],
  templateUrl: './aide.page.html',
  styleUrl: './aide.page.scss',
})
export class AidePage {
  private readonly paysService = inject(PaysService);

  protected readonly aide = toSignal(inject(DonneesService).chargerAide(), {
    initialValue: AIDE_VIDE,
  });
  protected readonly questions = computed(() =>
    this.aide().questions.filter((question) => question.pays === this.paysService.code()),
  );
  protected readonly contacts = computed(() =>
    this.aide().contacts.filter((contact) => contact.pays === this.paysService.code()),
  );

  constructor() {
    addIcons({ callOutline, mailOutline });
  }
}

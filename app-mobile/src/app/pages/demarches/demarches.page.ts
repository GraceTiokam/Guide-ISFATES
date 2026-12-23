import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { checkmarkCircle, ellipseOutline } from 'ionicons/icons';

import { ChoixPaysComponent } from '../../components/choix-pays/choix-pays.component';
import { PhaseDemarche } from '../../models/demarche.model';
import { DemarchesService } from '../../services/demarches.service';
import { contientRecherche } from '../../utils/recherche';

const PHASES: { phase: PhaseDemarche; titre: string }[] = [
  { phase: 'avant', titre: 'Avant le départ' },
  { phase: 'arrivee', titre: 'Après ton arrivée' },
];

@Component({
  selector: 'app-demarches',
  imports: [
    ChoixPaysComponent,
    FormsModule,
    IonContent,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonSearchbar,
    IonTitle,
    IonToolbar,
    RouterLink,
  ],
  templateUrl: './demarches.page.html',
  styleUrl: './demarches.page.scss',
})
export class DemarchesPage {
  protected readonly demarchesService = inject(DemarchesService);
  protected readonly recherche = signal('');

  /** Démarches correspondant à la recherche, regroupées par phase. */
  protected readonly groupes = computed(() => {
    const trouvees = this.demarchesService
      .demarchesDuPays()
      .filter(({ titre, resume }) => contientRecherche(`${titre} ${resume}`, this.recherche()));
    return PHASES.map(({ phase, titre }) => ({
      titre,
      demarches: trouvees.filter((demarche) => demarche.phase === phase),
    })).filter((groupe) => groupe.demarches.length > 0);
  });

  constructor() {
    addIcons({ checkmarkCircle, ellipseOutline });
  }
}

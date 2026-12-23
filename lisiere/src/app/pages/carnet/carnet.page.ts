import { DatePipe, I18nPluralPipe, TitleCasePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { Observation } from '../../core/models/observation.model';
import { CarnetService } from '../../core/services/carnet.service';
import { MessageEtatComponent } from '../../shared/components/message-etat/message-etat.component';
import { PhotoCarnetComponent } from '../../shared/components/photo-carnet/photo-carnet.component';

@Component({
  selector: 'app-carnet',
  imports: [
    DatePipe,
    I18nPluralPipe,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    MessageEtatComponent,
    PhotoCarnetComponent,
    RouterLink,
    TitleCasePipe,
  ],
  templateUrl: './carnet.page.html',
  styleUrl: './carnet.page.scss',
})
export class CarnetPage {
  private readonly router = inject(Router);
  readonly carnet = inject(CarnetService);

  readonly plurielObservations = { '=1': 'Une observation', other: '# observations' };
  readonly plurielEspeces = { '=1': 'une espèce', other: '# espèces' };

  /** Observations regroupées par mois ; la liste est déjà triée par date. */
  readonly mois = computed(() => {
    const groupes = new Map<string, Observation[]>();
    for (const observation of this.carnet.observations()) {
      const cle = observation.date.slice(0, 7);
      groupes.set(cle, [...(groupes.get(cle) ?? []), observation]);
    }
    return [...groupes].map(([cle, observations]) => ({ debut: `${cle}-01`, observations }));
  });

  noter(): void {
    void this.router.navigate(['/saisie']);
  }
}

import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { combineLatest, forkJoin, of, switchMap, tap } from 'rxjs';
import { FicheEspece, Saisonnalite, Signalement } from '../../core/models/espece.model';
import { Etat } from '../../core/models/etat.model';
import { CleGroupe, trouverGroupe } from '../../core/models/groupe.model';
import { CarnetService } from '../../core/services/carnet.service';
import { InaturalistService } from '../../core/services/inaturalist.service';
import { LieuService } from '../../core/services/lieu.service';
import { versEtat } from '../../core/utils/chargement';
import { MessageEtatComponent } from '../../shared/components/message-etat/message-etat.component';
import { PhotoEspeceComponent } from '../../shared/components/photo-espece/photo-espece.component';
import { SaisonComponent } from '../../shared/components/saison/saison.component';
import { PhotoSecoursDirective } from '../../shared/directives/photo-secours.directive';
import { SiPretDirective } from '../../shared/directives/si-pret.directive';
import { DistancePipe } from '../../shared/pipes/distance.pipe';

interface PresenceLocale {
  saison: Saisonnalite;
  signalements: Signalement[];
}

@Component({
  selector: 'app-espece',
  imports: [
    DatePipe,
    DistancePipe,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonSkeletonText,
    IonTitle,
    IonToolbar,
    MessageEtatComponent,
    PhotoEspeceComponent,
    PhotoSecoursDirective,
    RouterLink,
    SaisonComponent,
    SiPretDirective,
  ],
  templateUrl: './espece.page.html',
  styleUrl: './espece.page.scss',
})
export class EspecePage {
  private readonly inaturalist = inject(InaturalistService);
  private readonly carnet = inject(CarnetService);
  private readonly titre = inject(Title);
  readonly lieux = inject(LieuService);

  /** Identifiant iNaturalist, lu dans l'URL. */
  readonly id = input.required({ transform: numberAttribute });

  /** Onglet d'où vient la fiche : le bouton retour y ramène même après un rechargement. */
  readonly retour = '/' + inject(Router).url.split('/')[1];

  private readonly essai = signal(0);

  readonly fiche = toSignal(
    combineLatest([toObservable(this.id), toObservable(this.essai)]).pipe(
      switchMap(([id]) =>
        versEtat(
          this.inaturalist
            .fiche(id)
            .pipe(tap((fiche) => this.titre.setTitle(`${fiche.nom}, Lisière`))),
        ),
      ),
    ),
    { initialValue: { statut: 'chargement' } as Etat<FicheEspece> },
  );

  private readonly zone = computed(() => ({
    id: this.id(),
    lieu: this.lieux.lieu(),
    rayon: this.lieux.rayonKm(),
    essai: this.essai(),
  }));

  readonly presence = toSignal(
    toObservable(this.zone).pipe(
      switchMap(({ id, lieu, rayon }) =>
        lieu
          ? versEtat(
              forkJoin({
                saison: this.inaturalist.saisonnalite(id, lieu, rayon),
                signalements: this.inaturalist.derniersSignalements(id, lieu, rayon),
              }),
              ({ saison }) => saison.every((n) => n === 0),
            )
          : of<Etat<PresenceLocale>>({ statut: 'vide' }),
      ),
    ),
    { initialValue: { statut: 'chargement' } as Etat<PresenceLocale> },
  );

  readonly mesObservations = computed(() => this.carnet.deLEspece(this.id()));

  readonly nomLieu = computed(() => {
    const lieu = this.lieux.lieu();
    return lieu?.origine === 'position' ? 'votre position' : lieu?.nom;
  });

  nomGroupe(cle: CleGroupe): string {
    return trouverGroupe(cle).nom;
  }

  lienWikipedia(nomLatin: string): string {
    return `https://fr.wikipedia.org/w/index.php?search=${encodeURIComponent(nomLatin)}`;
  }

  reessayer(): void {
    this.essai.update((n) => n + 1);
  }
}

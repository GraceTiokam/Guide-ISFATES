import { DatePipe, DecimalPipe, I18nPluralPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  InfiniteScrollCustomEvent,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { chevronDownOutline, informationCircleOutline } from 'ionicons/icons';
import { firstValueFrom, of, switchMap } from 'rxjs';
import { PageEspeces, Periode } from '../../core/models/espece.model';
import { Etat } from '../../core/models/etat.model';
import { CleGroupe } from '../../core/models/groupe.model';
import { RAYONS_KM } from '../../core/models/lieu.model';
import { CarnetService } from '../../core/services/carnet.service';
import { CriteresEspeces, InaturalistService } from '../../core/services/inaturalist.service';
import { LieuService } from '../../core/services/lieu.service';
import { NotificationService } from '../../core/services/notification.service';
import { messageErreur, versEtat } from '../../core/utils/chargement';
import { ChoixLieuComponent } from '../../shared/components/choix-lieu/choix-lieu.component';
import { FiltreGroupesComponent } from '../../shared/components/filtre-groupes/filtre-groupes.component';
import { MessageEtatComponent } from '../../shared/components/message-etat/message-etat.component';
import { PhotoEspeceComponent } from '../../shared/components/photo-espece/photo-espece.component';
import { SiPretDirective } from '../../shared/directives/si-pret.directive';

@Component({
  selector: 'app-autour',
  imports: [
    ChoixLieuComponent,
    DatePipe,
    DecimalPipe,
    FiltreGroupesComponent,
    FormsModule,
    I18nPluralPipe,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonModal,
    IonSelect,
    IonSelectOption,
    IonSkeletonText,
    IonTitle,
    IonToolbar,
    MessageEtatComponent,
    PhotoEspeceComponent,
    RouterLink,
    SiPretDirective,
  ],
  templateUrl: './autour.page.html',
  styleUrl: './autour.page.scss',
})
export class AutourPage {
  private readonly inaturalist = inject(InaturalistService);
  private readonly notifications = inject(NotificationService);
  readonly carnet = inject(CarnetService);
  readonly lieux = inject(LieuService);

  readonly maintenant = new Date();
  readonly rayons = RAYONS_KM;
  readonly pluriel = {
    '=0': 'Aucune espèce signalée',
    '=1': 'Une espèce signalée',
    other: '# espèces signalées',
  };

  readonly groupe = signal<CleGroupe | null>(null);
  readonly periode = signal<Periode>('mois');
  readonly choixLieuOuvert = signal(false);
  readonly etat = signal<Etat<PageEspeces>>({ statut: 'chargement' });

  private readonly essai = signal(0);
  private dernierePage = 1;

  private readonly criteres = computed<CriteresEspeces | null>(() => {
    this.essai();
    const centre = this.lieux.lieu();
    return (
      centre && {
        centre,
        rayonKm: this.lieux.rayonKm(),
        groupe: this.groupe(),
        mois: this.periode() === 'mois' ? new Date().getMonth() + 1 : null,
      }
    );
  });

  constructor() {
    addIcons({ chevronDownOutline, informationCircleOutline });

    // Un changement de critère annule la requête en cours et repart de la première page.
    toObservable(this.criteres)
      .pipe(
        switchMap((criteres) => {
          this.dernierePage = 1;
          return criteres
            ? versEtat(this.inaturalist.especesAutour(criteres), (page) => !page.especes.length)
            : of<Etat<PageEspeces>>({ statut: 'vide' });
        }),
        takeUntilDestroyed(),
      )
      .subscribe((etat) => this.etat.set(etat));
  }

  reessayer(): void {
    this.essai.update((n) => n + 1);
  }

  elargir(): void {
    this.groupe.set(null);
    this.periode.set('annee');
  }

  async chargerSuite(evenement: InfiniteScrollCustomEvent): Promise<void> {
    const criteres = this.criteres();
    const etat = this.etat();
    if (criteres && etat.statut === 'pret') {
      try {
        const suite = await firstValueFrom(
          this.inaturalist.especesAutour(criteres, this.dernierePage + 1),
        );
        // Les critères ont pu changer pendant l'attente : la suite n'aurait plus de sens.
        if (this.criteres() === criteres) {
          this.dernierePage += 1;
          this.etat.set({
            statut: 'pret',
            donnees: { ...suite, especes: [...etat.donnees.especes, ...suite.especes] },
          });
        }
      } catch (erreur) {
        await this.notifications.annoncer(messageErreur(erreur));
      }
    }
    await evenement.target.complete();
  }
}

import { Component, inject, output, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { IonSearchbar, IonSkeletonText } from '@ionic/angular/standalone';
import { combineLatest, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { Espece } from '../../../core/models/espece.model';
import { Etat } from '../../../core/models/etat.model';
import { InaturalistService } from '../../../core/services/inaturalist.service';
import { versEtat } from '../../../core/utils/chargement';
import { SiPretDirective } from '../../directives/si-pret.directive';
import { LigneEspeceComponent } from '../ligne-espece/ligne-espece.component';
import { MessageEtatComponent } from '../message-etat/message-etat.component';

const LONGUEUR_MIN = 2;

/** Recherche d'une espèce par son nom. Émet l'espèce choisie, sans décider de la suite. */
@Component({
  selector: 'app-recherche-espece',
  imports: [
    FormsModule,
    IonSearchbar,
    IonSkeletonText,
    LigneEspeceComponent,
    MessageEtatComponent,
    SiPretDirective,
  ],
  templateUrl: './recherche-espece.component.html',
  styleUrl: './recherche-espece.component.scss',
})
export class RechercheEspeceComponent {
  private readonly inaturalist = inject(InaturalistService);

  readonly choisie = output<Espece>();

  readonly texte = signal('');
  readonly essai = signal(0);
  readonly exemples = ['Mésange bleue', 'Chêne', 'Renard roux', 'Coccinelle'];

  private readonly terme$ = toObservable(this.texte).pipe(
    map((texte) => (texte ?? '').trim()),
    debounceTime(300),
    distinctUntilChanged(),
  );

  /** `null` tant que la saisie est trop courte pour lancer une recherche. */
  readonly etat = toSignal(
    combineLatest([this.terme$, toObservable(this.essai)]).pipe(
      switchMap(([terme]) =>
        terme.length < LONGUEUR_MIN
          ? of<Etat<Espece[]> | null>(null)
          : versEtat(this.inaturalist.rechercher(terme), (especes) => !especes.length),
      ),
    ),
    { initialValue: null },
  );

  reessayer(): void {
    this.essai.update((n) => n + 1);
  }
}

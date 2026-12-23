import { Component, inject, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonInput, IonSpinner } from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { Etat } from '../../../core/models/etat.model';
import { Lieu } from '../../../core/models/lieu.model';
import { GeocodageService } from '../../../core/services/geocodage.service';
import { LieuService } from '../../../core/services/lieu.service';
import { versEtat } from '../../../core/utils/chargement';
import { SiPretDirective } from '../../directives/si-pret.directive';
import { MessageEtatComponent } from '../message-etat/message-etat.component';

/** Choix du lieu consulté : position de l'appareil, ou commune recherchée par son nom. */
@Component({
  selector: 'app-choix-lieu',
  imports: [
    IonButton,
    IonInput,
    IonSpinner,
    MessageEtatComponent,
    ReactiveFormsModule,
    SiPretDirective,
  ],
  templateUrl: './choix-lieu.component.html',
  styleUrl: './choix-lieu.component.scss',
})
export class ChoixLieuComponent {
  private readonly geocodage = inject(GeocodageService);
  private readonly lieux = inject(LieuService);
  private recherche?: Subscription;

  readonly termine = output<void>();

  readonly localisation = signal(false);
  readonly erreurPosition = signal<string | null>(null);
  readonly resultats = signal<Etat<Lieu[]> | null>(null);

  readonly formulaire = inject(FormBuilder).nonNullable.group({
    commune: ['', [Validators.required, Validators.minLength(2)]],
  });

  async utiliserPosition(): Promise<void> {
    this.localisation.set(true);
    this.erreurPosition.set(null);
    try {
      await this.lieux.utiliserPosition();
      this.termine.emit();
    } catch (erreur) {
      this.erreurPosition.set((erreur as Error).message);
    } finally {
      this.localisation.set(false);
    }
  }

  chercher(): void {
    this.formulaire.markAllAsTouched();
    if (this.formulaire.invalid) {
      return;
    }
    this.recherche?.unsubscribe();
    this.recherche = versEtat(
      this.geocodage.rechercher(this.formulaire.getRawValue().commune.trim()),
      (lieux) => !lieux.length,
    ).subscribe((etat) => this.resultats.set(etat));
  }

  async choisir(lieu: Lieu): Promise<void> {
    await this.lieux.choisir(lieu);
    this.termine.emit();
  }
}

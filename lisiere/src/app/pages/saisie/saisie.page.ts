import { Component, OnDestroy, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonInput,
  IonModal,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular/standalone';
import { firstValueFrom } from 'rxjs';
import { Espece } from '../../core/models/espece.model';
import { Coordonnees } from '../../core/models/lieu.model';
import { CarnetService } from '../../core/services/carnet.service';
import { InaturalistService } from '../../core/services/inaturalist.service';
import { NotificationService } from '../../core/services/notification.service';
import { PhotoService, SourcePhoto } from '../../core/services/photo.service';
import { PositionService } from '../../core/services/position.service';
import { messageErreur } from '../../core/utils/chargement';
import { dateLocaleIso } from '../../core/utils/date';
import { nombreEntier, pasDansLeFutur } from '../../core/utils/validateurs';
import { LigneEspeceComponent } from '../../shared/components/ligne-espece/ligne-espece.component';
import { MessageEtatComponent } from '../../shared/components/message-etat/message-etat.component';
import { RechercheEspeceComponent } from '../../shared/components/recherche-espece/recherche-espece.component';
import { CoordonneesPipe } from '../../shared/pipes/coordonnees.pipe';
import { SaisieEnCours } from './confirmer-abandon.guard';

/** Formulaire d'ajout et de modification d'une observation. */
@Component({
  selector: 'app-saisie',
  imports: [
    CoordonneesPipe,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonInput,
    IonModal,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
    LigneEspeceComponent,
    MessageEtatComponent,
    ReactiveFormsModule,
    RechercheEspeceComponent,
  ],
  templateUrl: './saisie.page.html',
  styleUrl: './saisie.page.scss',
})
export class SaisiePage implements OnInit, OnDestroy, SaisieEnCours {
  private readonly carnet = inject(CarnetService);
  private readonly inaturalist = inject(InaturalistService);
  private readonly photos = inject(PhotoService);
  private readonly position = inject(PositionService);
  private readonly navigation = inject(NavController);
  private readonly notifications = inject(NotificationService);
  private readonly fb = inject(FormBuilder);

  /** Observation à modifier (paramètre de route) ; absent pour un ajout. */
  readonly id = input<string>();
  /** Espèce préremplie (paramètre de requête), en venant d'une fiche. */
  readonly espece = input<string>();

  readonly aujourdhui = dateLocaleIso();
  readonly formulaire = this.fb.nonNullable.group({
    espece: this.fb.control<Espece | null>(null, Validators.required),
    date: [this.aujourdhui, [Validators.required, pasDansLeFutur]],
    nombre: new FormControl<number | null>(1, [
      Validators.required,
      Validators.min(1),
      Validators.max(9999),
      nombreEntier,
    ]),
    lieuDit: ['', Validators.maxLength(80)],
    note: ['', Validators.maxLength(500)],
    coordonnees: this.fb.control<Coordonnees | null>(null),
  });

  readonly introuvable = signal(false);
  readonly rechercheOuverte = signal(false);
  readonly localisation = signal(false);
  readonly enregistrement = signal(false);
  readonly erreurPosition = signal<string | null>(null);
  readonly erreurPhoto = signal<string | null>(null);
  readonly apercu = signal<string | null>(null);

  /** Photo déjà conservée, et nouvelle photo en attente d'enregistrement. */
  private photoConservee: string | null = null;
  private nouvellePhoto: Blob | null = null;

  ngOnInit(): void {
    const id = this.id();
    const especeId = Number(this.espece());
    if (id) {
      void this.preparerModification(id);
    } else if (especeId) {
      void this.preremplirEspece(especeId);
    }
  }

  ngOnDestroy(): void {
    this.libererApercu();
  }

  aDesModifications(): boolean {
    return this.formulaire.dirty;
  }

  choisirEspece(espece: Espece): void {
    this.formulaire.controls.espece.setValue(espece);
    this.formulaire.markAsDirty();
    this.rechercheOuverte.set(false);
  }

  async ajouterPosition(): Promise<void> {
    this.localisation.set(true);
    this.erreurPosition.set(null);
    try {
      this.changerCoordonnees(await this.position.localiser());
    } catch (erreur) {
      this.erreurPosition.set((erreur as Error).message);
    } finally {
      this.localisation.set(false);
    }
  }

  changerCoordonnees(coordonnees: Coordonnees | null): void {
    this.formulaire.controls.coordonnees.setValue(coordonnees);
    this.formulaire.markAsDirty();
  }

  async ajouterPhoto(source: SourcePhoto): Promise<void> {
    this.erreurPhoto.set(null);
    try {
      const photo = await this.photos.obtenir(source);
      if (photo) {
        this.libererApercu();
        this.nouvellePhoto = photo;
        this.apercu.set(URL.createObjectURL(photo));
        this.formulaire.markAsDirty();
      }
    } catch (erreur) {
      this.erreurPhoto.set((erreur as Error).message);
    }
  }

  retirerPhoto(): void {
    this.libererApercu();
    this.nouvellePhoto = null;
    this.photoConservee = null;
    this.formulaire.markAsDirty();
  }

  async enregistrer(): Promise<void> {
    this.formulaire.markAllAsTouched();
    const { espece, nombre, ...reste } = this.formulaire.getRawValue();
    if (this.formulaire.invalid || !espece || nombre === null || this.enregistrement()) {
      return;
    }

    this.enregistrement.set(true);
    let photoEcrite: string | null = null;
    try {
      photoEcrite = this.nouvellePhoto && (await this.photos.enregistrer(this.nouvellePhoto));
      const saisie = {
        ...reste,
        lieuDit: reste.lieuDit.trim(),
        note: reste.note.trim(),
        // Une fiche complète peut servir d'espèce : on ne garde que ce que le carnet affiche.
        espece: {
          id: espece.id,
          nom: espece.nom,
          nomLatin: espece.nomLatin,
          groupe: espece.groupe,
          photoUrl: espece.photoUrl,
        },
        nombre,
        photo: photoEcrite ?? this.photoConservee,
      };
      const id = this.id();
      if (id) {
        await this.carnet.modifier(id, saisie);
      } else {
        await this.carnet.ajouter(saisie);
      }
      photoEcrite = null;
      this.formulaire.markAsPristine();
      await this.navigation.navigateBack(id ? ['/carnet/observation', id] : '/carnet');
      await this.notifications.annoncer(id ? 'Observation modifiée' : 'Observation enregistrée');
    } catch {
      if (photoEcrite) {
        await this.photos.supprimer(photoEcrite);
      }
      await this.notifications.annoncer(
        'L’enregistrement a échoué. Libérez de l’espace, puis réessayez.',
      );
    } finally {
      this.enregistrement.set(false);
    }
  }

  private async preparerModification(id: string): Promise<void> {
    const observation = this.carnet.trouver(id);
    if (!observation) {
      this.introuvable.set(true);
      return;
    }
    const { espece, date, nombre, lieuDit, note, coordonnees, photo } = observation;
    this.formulaire.setValue({ espece, date, nombre, lieuDit, note, coordonnees });
    if (photo) {
      this.photoConservee = photo;
      try {
        this.apercu.set(await this.photos.url(photo));
      } catch {
        this.photoConservee = null;
      }
    }
  }

  private async preremplirEspece(id: number): Promise<void> {
    try {
      this.formulaire.controls.espece.setValue(await firstValueFrom(this.inaturalist.fiche(id)));
    } catch (erreur) {
      await this.notifications.annoncer(messageErreur(erreur));
    }
  }

  private libererApercu(): void {
    const adresse = this.apercu();
    if (adresse?.startsWith('blob:')) {
      URL.revokeObjectURL(adresse);
    }
    this.apercu.set(null);
  }
}

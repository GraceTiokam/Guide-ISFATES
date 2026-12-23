import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular/standalone';
import { CarnetService } from '../../core/services/carnet.service';
import { NotificationService } from '../../core/services/notification.service';
import { MessageEtatComponent } from '../../shared/components/message-etat/message-etat.component';
import { PhotoCarnetComponent } from '../../shared/components/photo-carnet/photo-carnet.component';
import { CoordonneesPipe } from '../../shared/pipes/coordonnees.pipe';

@Component({
  selector: 'app-observation',
  imports: [
    CoordonneesPipe,
    DatePipe,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    MessageEtatComponent,
    PhotoCarnetComponent,
    RouterLink,
  ],
  templateUrl: './observation.page.html',
  styleUrl: './observation.page.scss',
})
export class ObservationPage {
  private readonly carnet = inject(CarnetService);
  private readonly navigation = inject(NavController);
  private readonly alertes = inject(AlertController);
  private readonly notifications = inject(NotificationService);

  readonly id = input.required<string>();
  readonly observation = computed(() => this.carnet.trouver(this.id()));

  async confirmerSuppression(): Promise<void> {
    const alerte = await this.alertes.create({
      header: 'Supprimer cette observation ?',
      message: 'Elle sera effacée de cet appareil avec sa photo.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { text: 'Supprimer', role: 'destructive' },
      ],
    });
    await alerte.present();
    if ((await alerte.onDidDismiss()).role === 'destructive') {
      await this.supprimer();
    }
  }

  retourCarnet(): void {
    void this.navigation.navigateBack('/carnet');
  }

  private async supprimer(): Promise<void> {
    let message = 'Observation supprimée';
    try {
      await this.carnet.supprimer(this.id());
      this.retourCarnet();
    } catch {
      message = 'La suppression a échoué. Réessayez.';
    }
    await this.notifications.annoncer(message);
  }
}

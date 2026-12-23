import { Component, input, output } from '@angular/core';
import { IonButton } from '@ionic/angular/standalone';

/** Message d'erreur ou de contenu vide, avec l'action qui permet d'en sortir. */
@Component({
  selector: 'app-message-etat',
  imports: [IonButton],
  template: `
    <div class="message" [class.message--erreur]="erreur()" [attr.role]="erreur() ? 'alert' : null">
      <h2>{{ titre() }}</h2>
      <p>{{ texte() }}</p>
      @if (action(); as libelle) {
        <ion-button (click)="agir.emit()">{{ libelle }}</ion-button>
      }
    </div>
  `,
  styleUrl: './message-etat.component.scss',
})
export class MessageEtatComponent {
  readonly titre = input.required<string>();
  readonly texte = input.required<string>();
  readonly action = input<string>();
  readonly erreur = input(false);
  readonly agir = output<void>();
}

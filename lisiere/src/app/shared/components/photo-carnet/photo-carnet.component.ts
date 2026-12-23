import { Component, effect, inject, input, signal } from '@angular/core';
import { Observation } from '../../../core/models/observation.model';
import { PhotoService } from '../../../core/services/photo.service';
import { PhotoEspeceComponent } from '../photo-espece/photo-espece.component';

/** Photo prise par l'utilisateur ou, à défaut, photo de référence de l'espèce. */
@Component({
  selector: 'app-photo-carnet',
  imports: [PhotoEspeceComponent],
  template: `
    <app-photo-espece
      [url]="url()"
      [groupe]="observation().espece.groupe"
      [alt]="observation().espece.nom"
    />
  `,
})
export class PhotoCarnetComponent {
  private readonly photos = inject(PhotoService);

  readonly observation = input.required<Observation>();
  readonly url = signal<string | null>(null);

  constructor() {
    effect(async (surNettoyage) => {
      const { photo, espece } = this.observation();
      let perime = false;
      surNettoyage(() => (perime = true));

      let adresse = espece.photoUrl;
      if (photo) {
        try {
          adresse = await this.photos.url(photo);
        } catch {
          // Photo effacée de l'appareil : on garde celle de l'espèce.
        }
      }
      if (!perime) {
        this.url.set(adresse);
      }
    });
  }
}

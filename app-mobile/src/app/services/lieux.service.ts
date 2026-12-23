import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { Lieu, LieuProche } from '../models/lieu.model';
import { distanceEnKm } from '../utils/distance';
import { DonneesService } from './donnees.service';
import { GeolocalisationService } from './geolocalisation.service';
import { PaysService } from './pays.service';

/** Lieux utiles du pays choisi, triés par distance dès que la position est connue. */
@Injectable({ providedIn: 'root' })
export class LieuxService {
  private readonly paysService = inject(PaysService);
  private readonly geolocalisation = inject(GeolocalisationService);
  private readonly lieux = toSignal(inject(DonneesService).chargerLieux(), {
    initialValue: [] as Lieu[],
  });

  readonly lieuxDuPays = computed<LieuProche[]>(() => {
    const position = this.geolocalisation.position();
    return this.lieux()
      .filter((lieu) => lieu.pays === this.paysService.code())
      .map((lieu) => ({ ...lieu, distanceKm: position ? distanceEnKm(position, lieu) : null }))
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  });
}

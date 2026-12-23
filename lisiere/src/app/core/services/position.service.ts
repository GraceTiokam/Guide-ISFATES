import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { Coordonnees } from '../models/lieu.model';

export type CausePosition = 'refusee' | 'delai' | 'indisponible';

const MESSAGES: Record<CausePosition, string> = {
  refusee:
    'L’accès à la position est refusé. Autorisez-le dans les réglages, ou cherchez une commune.',
  delai:
    'Votre position n’a pas pu être trouvée à temps. Réessayez à découvert, ou cherchez une commune.',
  indisponible:
    'La position n’est pas disponible sur cet appareil. Activez la localisation, ou cherchez une commune.',
};

export class ErreurPosition extends Error {
  constructor(readonly motif: CausePosition) {
    super(MESSAGES[motif]);
  }
}

/** Géolocalisation de l'appareil (Capacitor Geolocation), permissions comprises. */
@Injectable({ providedIn: 'root' })
export class PositionService {
  async localiser(): Promise<Coordonnees> {
    try {
      await this.verifierPermission();
      const { coords } = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 12_000,
        maximumAge: 60_000,
      });
      return {
        latitude: coords.latitude,
        longitude: coords.longitude,
        precision: Math.round(coords.accuracy),
      };
    } catch (erreur) {
      throw erreur instanceof ErreurPosition ? erreur : new ErreurPosition(this.motif(erreur));
    }
  }

  /** Dans un navigateur, c'est `getCurrentPosition` qui déclenche la demande d'autorisation. */
  private async verifierPermission(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    let { location, coarseLocation } = await Geolocation.checkPermissions();
    if (location !== 'granted' && coarseLocation !== 'granted') {
      ({ location, coarseLocation } = await Geolocation.requestPermissions());
    }
    if (location !== 'granted' && coarseLocation !== 'granted') {
      throw new ErreurPosition('refusee');
    }
  }

  /** Codes 1 et 3 : API web. Codes « OS-PLUG-GLOC » : plugin Capacitor sur Android et iOS. */
  private motif(erreur: unknown): CausePosition {
    const code = (erreur as { code?: number | string } | null)?.code;
    if (code === 1 || code === 'OS-PLUG-GLOC-0003') {
      return 'refusee';
    }
    if (code === 3 || code === 'OS-PLUG-GLOC-0010') {
      return 'delai';
    }
    return 'indisponible';
  }
}

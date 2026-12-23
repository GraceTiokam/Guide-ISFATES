import { Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

import { Coordonnees } from '../models/lieu.model';

export type EtatPosition = 'inconnue' | 'recherche' | 'trouvee' | 'refusee' | 'indisponible';

/** Codes d’erreur « autorisation refusée » : plugin natif, puis navigateur. */
const CODES_REFUS: unknown[] = ['OS-PLUG-GLOC-0003', 1];

/** Donne accès au GPS du téléphone grâce au plugin Geolocation de Capacitor. */
@Injectable({ providedIn: 'root' })
export class GeolocalisationService {
  private readonly positionInterne = signal<Coordonnees | null>(null);
  private readonly etatInterne = signal<EtatPosition>('inconnue');

  readonly position = this.positionInterne.asReadonly();
  readonly etat = this.etatInterne.asReadonly();

  /** Appelée après une action de l’utilisateur, jamais au démarrage. */
  async localiser(): Promise<void> {
    this.etatInterne.set('recherche');
    try {
      if (!(await this.demanderAutorisation())) {
        this.etatInterne.set('refusee');
        return;
      }
      const { coords } = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15_000,
        maximumAge: 60_000,
      });
      this.positionInterne.set({ latitude: coords.latitude, longitude: coords.longitude });
      this.etatInterne.set('trouvee');
    } catch (erreur) {
      const code = (erreur as { code?: unknown }).code;
      this.etatInterne.set(CODES_REFUS.includes(code) ? 'refusee' : 'indisponible');
    }
  }

  /** Sur le web, c’est le navigateur qui pose la question au moment de la localisation. */
  private async demanderAutorisation(): Promise<boolean> {
    if (!Capacitor.isNativePlatform()) {
      return true;
    }
    const { location, coarseLocation } = await Geolocation.requestPermissions();
    return location === 'granted' || coarseLocation === 'granted';
  }
}

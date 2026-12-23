import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

/** Lecture et écriture d'objets JSON dans le stockage de l'appareil (Capacitor Preferences). */
@Injectable({ providedIn: 'root' })
export class StockageService {
  async lire<T>(cle: string): Promise<T | null> {
    const { value } = await Preferences.get({ key: cle });
    if (value === null) {
      return null;
    }
    try {
      return JSON.parse(value) as T;
    } catch {
      // Contenu illisible : on le met de côté au lieu de l'écraser à la prochaine écriture.
      await Preferences.set({ key: `${cle}.illisible`, value });
      return null;
    }
  }

  async ecrire(cle: string, valeur: unknown): Promise<void> {
    await Preferences.set({ key: cle, value: JSON.stringify(valeur) });
  }
}

import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

/** Enregistre des données sur l’appareil (SharedPreferences, UserDefaults ou localStorage). */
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
      return null;
    }
  }

  async ecrire<T>(cle: string, valeur: T): Promise<void> {
    await Preferences.set({ key: cle, value: JSON.stringify(valeur) });
  }
}

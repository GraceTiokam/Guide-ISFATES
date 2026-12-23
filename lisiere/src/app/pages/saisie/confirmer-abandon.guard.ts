import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { AlertController } from '@ionic/angular/standalone';

export interface SaisieEnCours {
  aDesModifications(): boolean;
}

/** Demande confirmation avant de quitter une saisie non enregistrée. */
export const confirmerAbandon: CanDeactivateFn<SaisieEnCours> = async (page) => {
  if (!page?.aDesModifications()) {
    return true;
  }
  const alerte = await inject(AlertController).create({
    header: 'Abandonner la saisie ?',
    message: 'Ce que vous avez saisi ne sera pas enregistré.',
    buttons: [
      { text: 'Continuer la saisie', role: 'cancel' },
      { text: 'Abandonner', role: 'destructive' },
    ],
  });
  await alerte.present();
  return (await alerte.onDidDismiss()).role === 'destructive';
};

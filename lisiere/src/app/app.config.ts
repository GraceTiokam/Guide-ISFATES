import { registerLocaleData } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import {
  ApplicationConfig,
  LOCALE_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { RouteReuseStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { routes } from './app.routes';
import { CarnetService } from './core/services/carnet.service';
import { LieuService } from './core/services/lieu.service';

registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Sans `eventCoalescing` : Ionic lit les classes de validation avant la détection différée,
    // et les messages d'erreur des champs n'apparaîtraient pas à l'envoi du formulaire.
    provideZoneChangeDetection(),
    provideIonicAngular({ mode: 'md', backButtonText: '' }),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'fr' },
    // Les données locales sont prêtes avant l'affichage du premier écran.
    provideAppInitializer(() => {
      const carnet = inject(CarnetService);
      const lieu = inject(LieuService);
      return Promise.all([carnet.restaurer(), lieu.restaurer()]);
    }),
  ],
};

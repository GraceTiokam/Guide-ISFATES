import { bootstrapApplication } from '@angular/platform-browser';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

// Fournit la fenêtre de prise de vue de Capacitor Camera dans un navigateur.
void defineCustomElements(window);

bootstrapApplication(AppComponent, appConfig).catch((erreur) => console.error(erreur));

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Aide } from '../models/aide.model';
import { Demarche } from '../models/demarche.model';
import { EcheanceAnnuelle } from '../models/echeance.model';
import { Lieu } from '../models/lieu.model';

/** Charge le contenu du guide, livré avec l’application dans public/data. */
@Injectable({ providedIn: 'root' })
export class DonneesService {
  private readonly http = inject(HttpClient);

  chargerDemarches(): Observable<Demarche[]> {
    return this.http.get<Demarche[]>('data/demarches.json');
  }

  chargerEcheances(): Observable<EcheanceAnnuelle[]> {
    return this.http.get<EcheanceAnnuelle[]>('data/echeances.json');
  }

  chargerLieux(): Observable<Lieu[]> {
    return this.http.get<Lieu[]>('data/lieux.json');
  }

  chargerAide(): Observable<Aide> {
    return this.http.get<Aide>('data/aide.json');
  }
}

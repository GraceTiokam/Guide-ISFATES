import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom, forkJoin, map, Observable, timeout } from 'rxjs';

import {
  CacheJoursFeries,
  EtatChargement,
  JourFerie,
  JourFerieApi,
} from '../models/jour-ferie.model';
import { CodePays, LISTE_PAYS } from '../models/pays.model';
import { aujourdhui } from '../utils/dates';
import { NOMS_FRANCAIS } from './noms-jours-feries';
import { PaysService } from './pays.service';
import { StockageService } from './stockage.service';

const URL_API = 'https://date.nager.at/api/v3/NextPublicHolidays';
const DELAI_MAX_MS = 10_000;
const CLE_CACHE = 'jours-feries';

/** Régions des campus : la Moselle et la Sarre ont des jours fériés qui leur sont propres. */
const REGIONS: Record<CodePays, string | null> = { FR: 'FR-57', DE: 'DE-SL', LU: null };

/** Jours fériés des trois pays, fournis par l’API publique Nager.Date. */
@Injectable({ providedIn: 'root' })
export class JoursFeriesService {
  private readonly http = inject(HttpClient);
  private readonly stockage = inject(StockageService);
  private readonly paysService = inject(PaysService);
  private readonly jours = signal<JourFerie[]>([]);
  private readonly etatInterne = signal<EtatChargement>('chargement');

  readonly etat = this.etatInterne.asReadonly();

  /** Prochains jours fériés du pays choisi. */
  readonly aVenir = computed(() =>
    this.jours().filter(
      (jour) => jour.pays === this.paysService.code() && jour.date >= aujourdhui(),
    ),
  );

  constructor() {
    void this.charger();
  }

  /** Interroge l’API. En cas d’échec, affiche la dernière réponse enregistrée. */
  async charger(): Promise<void> {
    this.etatInterne.set('chargement');
    try {
      const jours = await firstValueFrom(this.recuperer().pipe(timeout(DELAI_MAX_MS)));
      this.jours.set(jours);
      this.etatInterne.set('pret');
      await this.stockage.ecrire<CacheJoursFeries>(CLE_CACHE, { recupereLe: aujourdhui(), jours });
    } catch {
      const cache = await this.stockage.lire<CacheJoursFeries>(CLE_CACHE);
      this.jours.set(cache?.jours ?? []);
      this.etatInterne.set(cache ? 'hors-ligne' : 'erreur');
    }
  }

  /** Jour férié tombant à cette date dans l’un des pays donnés. */
  trouver(date: string, pays: CodePays[]): JourFerie | undefined {
    return this.jours().find((jour) => jour.date === date && pays.includes(jour.pays));
  }

  private recuperer(): Observable<JourFerie[]> {
    return forkJoin(LISTE_PAYS.map(({ code }) => this.recupererPays(code))).pipe(
      map((listes) => listes.flat()),
    );
  }

  private recupererPays(pays: CodePays): Observable<JourFerie[]> {
    return this.http.get<JourFerieApi[]>(`${URL_API}/${pays}`).pipe(
      map((reponse) =>
        reponse
          .filter((jour) => this.concerneLeCampus(jour, pays))
          .map((jour) => ({
            date: jour.date,
            nom: NOMS_FRANCAIS[jour.name] ?? jour.localName,
            nomLocal: jour.localName,
            pays,
          })),
      ),
    );
  }

  private concerneLeCampus(jour: JourFerieApi, pays: CodePays): boolean {
    const region = REGIONS[pays];
    const estLocal = region !== null && (jour.counties ?? []).includes(region);
    return jour.types.includes('Public') && (jour.global || estLocal);
  }
}

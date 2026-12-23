import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { CacheJoursFeries, JourFerieApi } from '../models/jour-ferie.model';
import { JoursFeriesService } from './jours-feries.service';
import { StockageService } from './stockage.service';

const URL_API = 'https://date.nager.at/api/v3/NextPublicHolidays';

function jour(donnees: Partial<JourFerieApi>): JourFerieApi {
  return {
    date: '2099-01-01',
    localName: 'Nom local',
    name: 'Nom inconnu',
    countryCode: 'FR',
    global: true,
    counties: null,
    types: ['Public'],
    ...donnees,
  };
}

describe('JoursFeriesService', () => {
  let http: HttpTestingController;
  let stockage: jasmine.SpyObj<StockageService>;

  beforeEach(() => {
    stockage = jasmine.createSpyObj<StockageService>('StockageService', ['lire', 'ecrire']);
    stockage.lire.and.resolveTo(null);
    stockage.ecrire.and.resolveTo();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: StockageService, useValue: stockage },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('garde les jours nationaux et ceux de la région du campus', async () => {
    const service = TestBed.inject(JoursFeriesService);
    http.expectOne(`${URL_API}/FR`).flush([
      jour({ date: '2099-01-01', name: "New Year's Day" }),
      jour({ date: '2099-04-10', name: 'Good Friday', global: false, counties: ['FR-57'] }),
      jour({ date: '2099-05-22', global: false, counties: ['FR-MQ'] }),
    ]);
    http.expectOne(`${URL_API}/DE`).flush([]);
    http.expectOne(`${URL_API}/LU`).flush([]);
    await new Promise((resolve) => setTimeout(resolve));

    expect(service.etat()).toBe('pret');
    expect(service.aVenir().map(({ nom }) => nom)).toEqual(['Jour de l’An', 'Vendredi saint']);
    expect(service.trouver('2099-04-10', ['FR'])?.nom).toBe('Vendredi saint');
    expect(service.trouver('2099-04-10', ['DE'])).toBeUndefined();
  });

  it('affiche la dernière réponse enregistrée quand l’API est injoignable', async () => {
    const cache: CacheJoursFeries = {
      recupereLe: '2098-12-01',
      jours: [{ date: '2099-12-25', nom: 'Noël', nomLocal: 'Noël', pays: 'FR' }],
    };
    stockage.lire.and.callFake(async <T>(cle: string) =>
      cle === 'jours-feries' ? (cache as T) : null,
    );
    const service = TestBed.inject(JoursFeriesService);
    http.expectOne(`${URL_API}/FR`).error(new ProgressEvent('error'));
    await new Promise((resolve) => setTimeout(resolve));

    expect(service.etat()).toBe('hors-ligne');
    expect(service.aVenir().length).toBe(1);
  });
});

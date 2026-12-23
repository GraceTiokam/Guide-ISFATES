import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FicheEspece, PageEspeces, Saisonnalite, Signalement } from '../models/espece.model';
import { InaturalistService } from './inaturalist.service';

const METZ = { latitude: 49.1193, longitude: 6.1757 };
const TAXON = {
  id: 13094,
  name: 'Parus major',
  preferred_common_name: 'mésange charbonnière',
  iconic_taxon_name: 'Aves',
  default_photo: { medium_url: 'https://exemple.test/1/medium.jpg', attribution: '(c) Test' },
};

describe('InaturalistService', () => {
  let service: InaturalistService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(InaturalistService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('traduit les critères en paramètres et la réponse en espèces', () => {
    let page: PageEspeces | undefined;
    service
      .especesAutour({ centre: METZ, rayonKm: 5, groupe: 'reptiles', mois: 4 }, 2)
      .subscribe((p) => (page = p));

    const requete = http.expectOne((r) => r.url.endsWith('/observations/species_counts'));
    expect(requete.request.params.get('iconic_taxa')).toBe('Reptilia,Amphibia');
    expect(requete.request.params.get('month')).toBe('4');
    expect(requete.request.params.get('radius')).toBe('5');
    expect(requete.request.params.get('page')).toBe('2');

    requete.flush({ total_results: 51, results: [{ count: 7, taxon: TAXON }] });
    expect(page?.total).toBe(51);
    expect(page?.especes[0]).toMatchObject({
      nom: 'Mésange charbonnière',
      groupe: 'oiseaux',
      nombreObservations: 7,
    });
  });

  it('utilise le nom latin et le groupe « autres » quand l’API est incomplète', () => {
    let noms: string[] = [];
    service.rechercher('x').subscribe((r) => (noms = r.map((e) => `${e.nom} ${e.groupe}`)));
    http
      .expectOne((r) => r.url.endsWith('/taxa/autocomplete'))
      .flush({ results: [{ id: 1, name: 'Hydra', iconic_taxon_name: null, default_photo: null }] });
    expect(noms).toEqual(['Hydra autres']);
  });

  it('indique la famille et ne redemande pas une fiche déjà lue', () => {
    let fiche: FicheEspece | undefined;
    service.fiche(13094).subscribe((f) => (fiche = f));
    http
      .expectOne((r) => r.url.endsWith('/taxa/13094'))
      .flush({ results: [{ ...TAXON, ancestors: [{ id: 2, name: 'Paridae', rank: 'family' }] }] });
    expect(fiche?.famille).toBe('Paridae');
    expect(fiche?.photo?.url).toContain('/large.jpg');

    let relue: FicheEspece | undefined;
    service.fiche(13094).subscribe((f) => (relue = f));
    expect(relue).toBe(fiche);
  });

  it('complète les mois absents de l’histogramme par zéro', () => {
    let mois: Saisonnalite = [];
    service.saisonnalite(1, METZ, 10).subscribe((m) => (mois = m));
    http
      .expectOne((r) => r.url.endsWith('/observations/histogram'))
      .flush({ results: { month_of_year: { '1': 3, '12': 8 } } });
    expect(mois).toEqual([3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8]);
  });

  it('ne calcule pas de distance pour une position masquée', () => {
    let resultat: Signalement[] = [];
    service.derniersSignalements(1, METZ, 10).subscribe((s) => (resultat = s));
    const base = { uri: 'u', observed_on: null, place_guess: null };
    http
      .expectOne((r) => r.url.endsWith('/v1/observations'))
      .flush({
        results: [
          { ...base, id: 1, geojson: { coordinates: [6.1757, 49.1193] } },
          { ...base, id: 2, obscured: true, geojson: { coordinates: [6.1757, 49.1193] } },
        ],
      });
    expect(resultat.map((s) => s.distance)).toEqual([0, null]);
  });
});

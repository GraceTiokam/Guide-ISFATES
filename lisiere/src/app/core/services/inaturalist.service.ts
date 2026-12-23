import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, of, tap } from 'rxjs';
import {
  Espece,
  FicheEspece,
  PageEspeces,
  Saisonnalite,
  Signalement,
} from '../models/espece.model';
import { CleGroupe, groupeDepuisTaxon, trouverGroupe } from '../models/groupe.model';
import {
  ComptageApi,
  HistogrammeApi,
  ObservationApi,
  ReponsePaginee,
  TaxonApi,
} from '../models/inaturalist-api.model';
import { Coordonnees } from '../models/lieu.model';
import { distanceEntre } from '../utils/distance';

const API = 'https://api.inaturalist.org/v1';
export const TAILLE_PAGE = 24;

export interface CriteresEspeces {
  centre: Coordonnees;
  rayonKm: number;
  groupe: CleGroupe | null;
  /** De 1 à 12 ; `null` pour toute l'année. */
  mois: number | null;
}

/** Seul point d'accès à l'API iNaturalist : requêtes et conversion vers les modèles de l'application. */
@Injectable({ providedIn: 'root' })
export class InaturalistService {
  private readonly http = inject(HttpClient);
  private readonly fiches = new Map<number, FicheEspece>();

  especesAutour(criteres: CriteresEspeces, page = 1): Observable<PageEspeces> {
    let params = this.zone(criteres.centre, criteres.rayonKm)
      .set('locale', 'fr')
      .set('per_page', TAILLE_PAGE)
      .set('page', page);
    if (criteres.mois) {
      params = params.set('month', criteres.mois);
    }
    if (criteres.groupe) {
      params = params.set('iconic_taxa', trouverGroupe(criteres.groupe).taxons.join(','));
    }
    return this.http
      .get<ReponsePaginee<ComptageApi>>(`${API}/observations/species_counts`, { params })
      .pipe(
        map((reponse) => ({
          total: reponse.total_results,
          especes: reponse.results.map(({ count, taxon }) => ({
            ...this.versEspece(taxon),
            nombreObservations: count,
          })),
        })),
      );
  }

  rechercher(texte: string): Observable<Espece[]> {
    const params = new HttpParams({
      fromObject: { q: texte, locale: 'fr', rank: 'species', is_active: true, per_page: 20 },
    });
    return this.http
      .get<ReponsePaginee<TaxonApi>>(`${API}/taxa/autocomplete`, { params })
      .pipe(map((reponse) => reponse.results.map((taxon) => this.versEspece(taxon))));
  }

  fiche(id: number): Observable<FicheEspece> {
    const enCache = this.fiches.get(id);
    if (enCache) {
      return of(enCache);
    }
    return this.http
      .get<ReponsePaginee<TaxonApi>>(`${API}/taxa/${id}`, { params: { locale: 'fr' } })
      .pipe(
        map((reponse) => this.versFiche(reponse.results[0])),
        tap((fiche) => this.fiches.set(id, fiche)),
      );
  }

  saisonnalite(id: number, centre: Coordonnees, rayonKm: number): Observable<Saisonnalite> {
    const params = this.zone(centre, rayonKm)
      .set('taxon_id', id)
      .set('date_field', 'observed')
      .set('interval', 'month_of_year');
    return this.http
      .get<HistogrammeApi>(`${API}/observations/histogram`, { params })
      .pipe(
        map(({ results }) =>
          Array.from({ length: 12 }, (_, i) => results.month_of_year[String(i + 1)] ?? 0),
        ),
      );
  }

  derniersSignalements(
    id: number,
    centre: Coordonnees,
    rayonKm: number,
  ): Observable<Signalement[]> {
    const params = this.zone(centre, rayonKm)
      .set('taxon_id', id)
      .set('order_by', 'observed_on')
      .set('per_page', 5);
    return this.http
      .get<ReponsePaginee<ObservationApi>>(`${API}/observations`, { params })
      .pipe(map((reponse) => reponse.results.map((o) => this.versSignalement(o, centre))));
  }

  /** Zone de recherche, limitée aux observations dont l'espèce est confirmée par la communauté. */
  private zone(centre: Coordonnees, rayonKm: number): HttpParams {
    return new HttpParams({
      fromObject: {
        lat: centre.latitude,
        lng: centre.longitude,
        radius: rayonKm,
        quality_grade: 'research',
      },
    });
  }

  private versEspece(taxon: TaxonApi): Espece {
    const nom = taxon.preferred_common_name || taxon.name;
    return {
      id: taxon.id,
      nom: nom.charAt(0).toLocaleUpperCase('fr') + nom.slice(1),
      nomLatin: taxon.name,
      groupe: groupeDepuisTaxon(taxon.iconic_taxon_name),
      photoUrl: taxon.default_photo?.medium_url ?? null,
    };
  }

  private versFiche(taxon: TaxonApi): FicheEspece {
    const photo = taxon.default_photo;
    const famille = taxon.ancestors?.find((ancetre) => ancetre.rank === 'family');
    return {
      ...this.versEspece(taxon),
      photo: photo?.medium_url
        ? {
            url: photo.medium_url.replace('/medium.', '/large.'),
            credit: photo.attribution ?? 'iNaturalist',
          }
        : null,
      famille: famille ? this.nomFamille(famille) : null,
    };
  }

  private versSignalement(observation: ObservationApi, centre: Coordonnees): Signalement {
    const point = observation.geojson?.coordinates;
    return {
      id: observation.id,
      date: observation.observed_on,
      lieu: observation.place_guess,
      photoUrl: observation.photos?.[0]?.url?.replace('/square.', '/small.') ?? null,
      url: observation.uri,
      distance:
        point && !observation.obscured
          ? distanceEntre(centre, { longitude: point[0], latitude: point[1] })
          : null,
    };
  }

  private nomFamille({ name, preferred_common_name: nom }: TaxonApi): string {
    return nom && nom !== name ? `${nom} (${name})` : name;
  }
}

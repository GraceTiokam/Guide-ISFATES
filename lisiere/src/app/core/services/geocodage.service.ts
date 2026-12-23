import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Lieu } from '../models/lieu.model';

interface ReponseGeocodage {
  /** Absent quand aucun lieu ne correspond. */
  results?: {
    name: string;
    latitude: number;
    longitude: number;
    admin1?: string;
    country?: string;
  }[];
}

/** Recherche d'une commune par son nom (API de géocodage Open-Meteo). */
@Injectable({ providedIn: 'root' })
export class GeocodageService {
  private readonly http = inject(HttpClient);

  rechercher(nom: string): Observable<Lieu[]> {
    return this.http
      .get<ReponseGeocodage>('https://geocoding-api.open-meteo.com/v1/search', {
        params: { name: nom, count: 8, language: 'fr', format: 'json' },
      })
      .pipe(
        map((reponse) =>
          (reponse.results ?? []).map((r) => ({
            nom: r.name,
            detail: [r.admin1, r.country].filter(Boolean).join(', '),
            latitude: r.latitude,
            longitude: r.longitude,
            origine: 'recherche' as const,
          })),
        ),
      );
  }
}

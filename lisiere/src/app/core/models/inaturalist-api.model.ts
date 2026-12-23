/** Sous-ensemble des réponses de l'API iNaturalist v1 réellement exploité par l'application. */
export interface ReponsePaginee<T> {
  total_results: number;
  page: number;
  per_page: number;
  results: T[];
}

export interface PhotoApi {
  medium_url?: string | null;
  attribution?: string;
}

export interface TaxonApi {
  id: number;
  name: string;
  preferred_common_name?: string;
  iconic_taxon_name?: string | null;
  default_photo?: PhotoApi | null;
  rank?: string;
  /** Présent dans le détail d'un taxon, pas dans les listes. */
  ancestors?: TaxonApi[];
}

export interface ComptageApi {
  count: number;
  taxon: TaxonApi;
}

export interface ObservationApi {
  id: number;
  uri: string;
  observed_on: string | null;
  place_guess: string | null;
  obscured?: boolean;
  geojson?: { coordinates: [number, number] } | null;
  photos?: { url?: string }[];
}

export interface HistogrammeApi {
  results: { month_of_year: Record<string, number> };
}

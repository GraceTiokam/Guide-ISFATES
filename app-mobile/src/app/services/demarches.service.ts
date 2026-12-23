import { computed, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { Demarche, SuiviDemarche } from '../models/demarche.model';
import { DonneesService } from './donnees.service';
import { PaysService } from './pays.service';
import { StockageService } from './stockage.service';

const CLE_SUIVI = 'suivi-demarches';
const SUIVI_VIDE: SuiviDemarche = { terminee: false, documentsPrets: [] };

/** Démarches du guide et avancement de l’étudiant. */
@Injectable({ providedIn: 'root' })
export class DemarchesService {
  private readonly stockage = inject(StockageService);
  private readonly paysService = inject(PaysService);
  private readonly suivis = signal<Record<string, SuiviDemarche>>({});

  readonly demarches = toSignal(inject(DonneesService).chargerDemarches(), {
    initialValue: [] as Demarche[],
  });

  /** Démarches du pays choisi. */
  readonly demarchesDuPays = computed(() =>
    this.demarches().filter((demarche) => demarche.pays === this.paysService.code()),
  );

  readonly demarchesRestantes = computed(() =>
    this.demarchesDuPays().filter((demarche) => !this.suivi(demarche.id).terminee),
  );

  readonly nombreTerminees = computed(
    () => this.demarchesDuPays().length - this.demarchesRestantes().length,
  );

  constructor() {
    void this.restaurer();
  }

  trouver(id: string): Demarche | undefined {
    return this.demarches().find((demarche) => demarche.id === id);
  }

  suivi(id: string): SuiviDemarche {
    return this.suivis()[id] ?? SUIVI_VIDE;
  }

  basculerTerminee(id: string): void {
    const suivi = this.suivi(id);
    this.enregistrer(id, { ...suivi, terminee: !suivi.terminee });
  }

  basculerDocument(id: string, document: string): void {
    const suivi = this.suivi(id);
    const documentsPrets = suivi.documentsPrets.includes(document)
      ? suivi.documentsPrets.filter((pret) => pret !== document)
      : [...suivi.documentsPrets, document];
    this.enregistrer(id, { ...suivi, documentsPrets });
  }

  private enregistrer(id: string, suivi: SuiviDemarche): void {
    this.suivis.update((suivis) => ({ ...suivis, [id]: suivi }));
    void this.stockage.ecrire(CLE_SUIVI, this.suivis());
  }

  private async restaurer(): Promise<void> {
    const suivis = await this.stockage.lire<Record<string, SuiviDemarche>>(CLE_SUIVI);
    if (suivis) {
      this.suivis.set(suivis);
    }
  }
}

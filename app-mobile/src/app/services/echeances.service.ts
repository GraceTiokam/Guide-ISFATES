import { computed, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { Echeance, EcheanceAnnuelle, NouvelleEcheance } from '../models/echeance.model';
import { aujourdhui, prochaineOccurrence } from '../utils/dates';
import { DonneesService } from './donnees.service';
import { PaysService } from './pays.service';
import { StockageService } from './stockage.service';

const CLE_ECHEANCES = 'echeances-personnelles';

/** Réunit les échéances du guide et celles que l’étudiant ajoute. */
@Injectable({ providedIn: 'root' })
export class EcheancesService {
  private readonly stockage = inject(StockageService);
  private readonly paysService = inject(PaysService);
  private readonly personnelles = signal<Echeance[]>([]);
  private readonly annuelles = toSignal(inject(DonneesService).chargerEcheances(), {
    initialValue: [] as EcheanceAnnuelle[],
  });

  /** Échéances à venir dans le pays choisi, de la plus proche à la plus lointaine. */
  readonly aVenir = computed(() => {
    const reference = aujourdhui();
    const duGuide = this.annuelles().map((echeance) => this.versEcheance(echeance, reference));
    return [...duGuide, ...this.personnelles()]
      .filter((echeance) => echeance.date >= reference)
      .filter((echeance) => echeance.pays.includes(this.paysService.code()))
      .sort((a, b) => a.date.localeCompare(b.date));
  });

  constructor() {
    void this.restaurer();
  }

  ajouter(saisie: NouvelleEcheance): void {
    this.enregistrer([
      ...this.personnelles(),
      {
        id: `perso-${Date.now()}`,
        titre: saisie.titre.trim(),
        date: saisie.date,
        periode: null,
        pays: [saisie.pays],
        description: '',
        demarcheId: null,
        personnelle: true,
      },
    ]);
  }

  supprimer(id: string): void {
    this.enregistrer(this.personnelles().filter((echeance) => echeance.id !== id));
  }

  retablir(echeance: Echeance): void {
    this.enregistrer([...this.personnelles(), echeance]);
  }

  private versEcheance(annuelle: EcheanceAnnuelle, reference: string): Echeance {
    const { mois, jour, ...reste } = annuelle;
    return { ...reste, date: prochaineOccurrence(mois, jour, reference), personnelle: false };
  }

  private enregistrer(echeances: Echeance[]): void {
    this.personnelles.set(echeances);
    void this.stockage.ecrire(CLE_ECHEANCES, echeances);
  }

  private async restaurer(): Promise<void> {
    const echeances = await this.stockage.lire<Echeance[]>(CLE_ECHEANCES);
    if (echeances) {
      this.personnelles.set(echeances);
    }
  }
}

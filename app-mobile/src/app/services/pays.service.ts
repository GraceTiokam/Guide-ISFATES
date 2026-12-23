import { computed, inject, Injectable, signal } from '@angular/core';

import { CodePays, trouverPays } from '../models/pays.model';
import { StockageService } from './stockage.service';

const CLE_PAYS = 'pays';

/** Pays choisi par l’étudiant. Il filtre le contenu de tous les onglets. */
@Injectable({ providedIn: 'root' })
export class PaysService {
  private readonly stockage = inject(StockageService);
  private readonly codeChoisi = signal<CodePays>('FR');

  readonly code = this.codeChoisi.asReadonly();
  readonly pays = computed(() => trouverPays(this.codeChoisi()));

  constructor() {
    void this.restaurer();
  }

  choisir(code: CodePays): void {
    this.codeChoisi.set(code);
    void this.stockage.ecrire(CLE_PAYS, code);
  }

  private async restaurer(): Promise<void> {
    const code = await this.stockage.lire<CodePays>(CLE_PAYS);
    if (code) {
      this.codeChoisi.set(code);
    }
  }
}

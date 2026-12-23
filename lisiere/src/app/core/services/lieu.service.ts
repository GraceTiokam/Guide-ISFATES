import { Injectable, inject, signal } from '@angular/core';
import { Lieu } from '../models/lieu.model';
import { PositionService } from './position.service';
import { StockageService } from './stockage.service';

const CLE = 'lisiere.lieu';

interface LieuEnregistre {
  lieu: Lieu | null;
  rayonKm: number;
}

/** Lieu et rayon consultés, partagés entre les pages et conservés d'une session à l'autre. */
@Injectable({ providedIn: 'root' })
export class LieuService {
  private readonly position = inject(PositionService);
  private readonly stockage = inject(StockageService);

  private readonly lieuCourant = signal<Lieu | null>(null);
  private readonly rayonCourant = signal(10);

  readonly lieu = this.lieuCourant.asReadonly();
  readonly rayonKm = this.rayonCourant.asReadonly();

  async restaurer(): Promise<void> {
    const enregistre = await this.stockage.lire<LieuEnregistre>(CLE);
    if (enregistre) {
      this.lieuCourant.set(enregistre.lieu);
      this.rayonCourant.set(enregistre.rayonKm);
    }
  }

  async utiliserPosition(): Promise<void> {
    const coordonnees = await this.position.localiser();
    await this.choisir({ ...coordonnees, nom: 'Autour de vous', origine: 'position' });
  }

  async choisir(lieu: Lieu): Promise<void> {
    this.lieuCourant.set(lieu);
    await this.enregistrer();
  }

  async changerRayon(rayonKm: number): Promise<void> {
    this.rayonCourant.set(rayonKm);
    await this.enregistrer();
  }

  private enregistrer(): Promise<void> {
    return this.stockage.ecrire(CLE, { lieu: this.lieu(), rayonKm: this.rayonKm() });
  }
}

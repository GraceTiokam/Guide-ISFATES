import { Injectable, computed, inject, signal } from '@angular/core';
import { Observation, SaisieObservation } from '../models/observation.model';
import { PhotoService } from './photo.service';
import { nouvelIdentifiant } from '../utils/identifiant';
import { StockageService } from './stockage.service';

const CLE = 'lisiere.carnet';

/** Observations personnelles : lecture, ajout, modification, suppression et persistance. */
@Injectable({ providedIn: 'root' })
export class CarnetService {
  private readonly stockage = inject(StockageService);
  private readonly photos = inject(PhotoService);

  private readonly liste = signal<Observation[]>([]);

  /** De la plus récente à la plus ancienne. */
  readonly observations = computed(() =>
    [...this.liste()].sort(
      (a, b) => b.date.localeCompare(a.date) || b.creeLe.localeCompare(a.creeLe),
    ),
  );
  readonly idsEspeces = computed(() => new Set(this.liste().map((o) => o.espece.id)));

  async restaurer(): Promise<void> {
    this.liste.set((await this.stockage.lire<Observation[]>(CLE)) ?? []);
  }

  trouver(id: string): Observation | undefined {
    return this.liste().find((o) => o.id === id);
  }

  deLEspece(especeId: number): Observation[] {
    return this.observations().filter((o) => o.espece.id === especeId);
  }

  async ajouter(saisie: SaisieObservation): Promise<Observation> {
    const observation: Observation = {
      ...saisie,
      id: nouvelIdentifiant(),
      creeLe: new Date().toISOString(),
    };
    await this.remplacer([...this.liste(), observation]);
    return observation;
  }

  async modifier(id: string, saisie: SaisieObservation): Promise<void> {
    const ancienne = this.trouver(id);
    await this.remplacer(this.liste().map((o) => (o.id === id ? { ...o, ...saisie } : o)));
    if (ancienne?.photo && ancienne.photo !== saisie.photo) {
      await this.photos.supprimer(ancienne.photo);
    }
  }

  async supprimer(id: string): Promise<void> {
    const observation = this.trouver(id);
    await this.remplacer(this.liste().filter((o) => o.id !== id));
    if (observation?.photo) {
      await this.photos.supprimer(observation.photo);
    }
  }

  /** L'affichage ne change qu'une fois l'écriture réussie. */
  private async remplacer(observations: Observation[]): Promise<void> {
    await this.stockage.ecrire(CLE, observations);
    this.liste.set(observations);
  }
}

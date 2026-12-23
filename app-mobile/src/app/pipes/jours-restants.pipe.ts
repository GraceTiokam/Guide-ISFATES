import { Pipe, PipeTransform } from '@angular/core';

import { aujourdhui, joursEntre } from '../utils/dates';

/** Affiche le délai avant une date (aaaa-mm-jj) : « Aujourd’hui », « Demain », « Dans 12 jours ». */
@Pipe({ name: 'joursRestants' })
export class JoursRestantsPipe implements PipeTransform {
  transform(date: string, reference: string = aujourdhui()): string {
    const jours = joursEntre(reference, date);
    if (jours < 0) {
      return 'Passé';
    }
    if (jours === 0) {
      return 'Aujourd’hui';
    }
    return jours === 1 ? 'Demain' : `Dans ${jours} jours`;
  }
}

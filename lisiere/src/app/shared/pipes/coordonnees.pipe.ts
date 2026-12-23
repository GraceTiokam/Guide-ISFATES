import { Pipe, PipeTransform } from '@angular/core';
import { Coordonnees } from '../../core/models/lieu.model';

/** Coordonnées décimales avec points cardinaux : « 49,1193° N, 6,1757° E ». */
@Pipe({ name: 'coordonnees' })
export class CoordonneesPipe implements PipeTransform {
  transform({ latitude, longitude }: Coordonnees): string {
    const angle = (valeur: number, positif: string, negatif: string) =>
      `${Math.abs(valeur).toFixed(4).replace('.', ',')}° ${valeur < 0 ? negatif : positif}`;
    return `${angle(latitude, 'N', 'S')}, ${angle(longitude, 'E', 'O')}`;
  }
}

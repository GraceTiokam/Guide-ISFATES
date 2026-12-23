import { Pipe, PipeTransform } from '@angular/core';

/** Affiche une distance en mètres ou en kilomètres : 0.35 → « 350 m », 4.27 → « 4,3 km ». */
@Pipe({ name: 'distance' })
export class DistancePipe implements PipeTransform {
  transform(kilometres: number): string {
    if (kilometres < 0.995) {
      return `${Math.max(10, Math.round(kilometres * 100) * 10)} m`;
    }
    const decimales = kilometres < 10 ? 1 : 0;
    return `${kilometres.toLocaleString('fr-FR', { maximumFractionDigits: decimales })} km`;
  }
}

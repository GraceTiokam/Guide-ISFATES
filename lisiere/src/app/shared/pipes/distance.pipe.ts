import { Pipe, PipeTransform } from '@angular/core';

/** Distance lisible à partir d'une valeur en mètres : « 350 m », « 2,4 km », « 18 km ». */
@Pipe({ name: 'distance' })
export class DistancePipe implements PipeTransform {
  transform(metres: number): string {
    if (metres < 950) {
      return `${Math.max(10, Math.round(metres / 10) * 10)} m`;
    }
    const km = metres / 1000;
    return `${km.toLocaleString('fr-FR', { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;
  }
}

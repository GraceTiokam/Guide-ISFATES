import { AbstractControl, ValidationErrors } from '@angular/forms';
import { dateLocaleIso } from './date';

export function pasDansLeFutur(controle: AbstractControl<string>): ValidationErrors | null {
  return controle.value && controle.value > dateLocaleIso() ? { futur: true } : null;
}

export function nombreEntier(controle: AbstractControl<number | null>): ValidationErrors | null {
  return controle.value === null || Number.isInteger(controle.value) ? null : { entier: true };
}

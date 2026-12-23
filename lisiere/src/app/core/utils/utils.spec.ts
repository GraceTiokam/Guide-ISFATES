import { HttpErrorResponse } from '@angular/common/http';
import { FormControl } from '@angular/forms';
import { firstValueFrom, of, throwError, toArray } from 'rxjs';
import { messageErreur, versEtat } from './chargement';
import { dateLocaleIso } from './date';
import { distanceEntre } from './distance';
import { nombreEntier, pasDansLeFutur } from './validateurs';

describe('utilitaires', () => {
  it('mesure Metz–Sarrebruck à environ 60 km', () => {
    const d = distanceEntre(
      { latitude: 49.1193, longitude: 6.1757 },
      { latitude: 49.2354, longitude: 6.9965 },
    );
    expect(d / 1000).toBeGreaterThan(59);
    expect(d / 1000).toBeLessThan(63);
  });

  it('écrit la date locale', () => {
    expect(dateLocaleIso(new Date(2026, 0, 5, 0, 10))).toBe('2026-01-05');
  });

  it('refuse une date future et un nombre décimal', () => {
    expect(pasDansLeFutur(new FormControl('2999-01-01', { nonNullable: true }))).toEqual({
      futur: true,
    });
    expect(pasDansLeFutur(new FormControl(dateLocaleIso(), { nonNullable: true }))).toBeNull();
    expect(nombreEntier(new FormControl(1.5))).toEqual({ entier: true });
    expect(nombreEntier(new FormControl(2))).toBeNull();
  });

  it('passe par le chargement puis distingue prêt, vide et erreur', async () => {
    const statuts = async (source: Parameters<typeof versEtat<number[]>>[0]) =>
      (await firstValueFrom(versEtat(source, (d) => !d.length).pipe(toArray()))).map(
        (e) => e.statut,
      );
    expect(await statuts(of([1]))).toEqual(['chargement', 'pret']);
    expect(await statuts(of([]))).toEqual(['chargement', 'vide']);
    expect(await statuts(throwError(() => new Error('x')))).toEqual(['chargement', 'erreur']);
  });

  it('adapte le message à la cause', () => {
    expect(messageErreur(new HttpErrorResponse({ status: 0 }))).toContain('réseau');
    expect(messageErreur(new HttpErrorResponse({ status: 429 }))).toContain('minute');
    expect(messageErreur(new HttpErrorResponse({ status: 503 }))).toContain('503');
  });
});

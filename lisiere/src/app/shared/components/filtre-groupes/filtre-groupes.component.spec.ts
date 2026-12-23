import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CleGroupe } from '../../../core/models/groupe.model';
import { FiltreGroupesComponent } from './filtre-groupes.component';

@Component({
  imports: [FiltreGroupesComponent],
  template: `<app-filtre-groupes [(groupe)]="groupe" />`,
})
class HoteComponent {
  readonly groupe = signal<CleGroupe | null>(null);
}

describe('FiltreGroupesComponent', () => {
  it('synchronise la sélection avec le parent dans les deux sens', () => {
    const fixture = TestBed.createComponent(HoteComponent);
    fixture.detectChanges();
    const boutons = [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
    const plantes = boutons.find((b) => b.textContent?.trim() === 'Plantes')!;

    plantes.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.groupe()).toBe('plantes');
    expect(plantes.getAttribute('aria-pressed')).toBe('true');

    fixture.componentInstance.groupe.set(null);
    fixture.detectChanges();
    expect(plantes.getAttribute('aria-pressed')).toBe('false');
  });
});

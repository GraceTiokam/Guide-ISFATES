import { TestBed } from '@angular/core/testing';
import { RideFilters } from '../../core/models/ride.model';
import { RideFilterBar } from './ride-filter-bar';

const EMPTY: RideFilters = { text: '', from: '', to: '', onlyFree: false };

describe('RideFilterBar', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('attend une pause de frappe, et accepte le même mot après un effacement', () => {
    const fixture = TestBed.createComponent(RideFilterBar);
    fixture.componentRef.setInput('filters', EMPTY);
    fixture.detectChanges();
    const emitted: string[] = [];
    fixture.componentInstance.textChange.subscribe((text) => emitted.push(text));

    const field: HTMLInputElement = fixture.nativeElement.querySelector('#filter-text');
    const type = (text: string) => {
      field.value = text;
      field.dispatchEvent(new Event('input'));
    };

    type('me');
    vi.advanceTimersByTime(100);
    type('metz');
    vi.advanceTimersByTime(300);
    expect(emitted).toEqual(['metz']);

    // Les filtres reçus sont redevenus vides : « metz » est de nouveau un changement.
    type('metz');
    vi.advanceTimersByTime(300);
    expect(emitted).toEqual(['metz', 'metz']);
  });
});

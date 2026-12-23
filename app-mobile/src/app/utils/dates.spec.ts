import { joursEntre, prochaineOccurrence } from './dates';

describe('dates', () => {
  it('garde l’année en cours quand la date n’est pas passée', () => {
    expect(prochaineOccurrence(9, 30, '2026-09-30')).toBe('2026-09-30');
  });

  it('passe à l’année suivante quand la date est passée', () => {
    expect(prochaineOccurrence(1, 15, '2026-12-23')).toBe('2027-01-15');
  });

  it('compte les jours malgré le passage à l’heure d’été', () => {
    expect(joursEntre('2027-03-27', '2027-03-29')).toBe(2);
  });
});

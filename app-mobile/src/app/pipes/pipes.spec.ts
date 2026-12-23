import { DistancePipe } from './distance.pipe';
import { JoursRestantsPipe } from './jours-restants.pipe';

describe('DistancePipe', () => {
  const pipe = new DistancePipe();

  it('affiche les courtes distances en mètres', () => {
    expect(pipe.transform(0.352)).toBe('350 m');
  });

  it('passe en kilomètres à partir d’un kilomètre', () => {
    expect(pipe.transform(0.999)).toBe('1 km');
    expect(pipe.transform(4.27)).toBe('4,3 km');
    expect(pipe.transform(57.4)).toBe('57 km');
  });
});

describe('JoursRestantsPipe', () => {
  const pipe = new JoursRestantsPipe();

  it('nomme les jours proches et compte les autres', () => {
    expect(pipe.transform('2026-12-23', '2026-12-23')).toBe('Aujourd’hui');
    expect(pipe.transform('2026-12-24', '2026-12-23')).toBe('Demain');
    expect(pipe.transform('2027-01-15', '2026-12-23')).toBe('Dans 23 jours');
  });
});

import { DurationPipe } from './duration.pipe';
import { TimeUntilPipe } from './time-until.pipe';

describe('DurationPipe', () => {
  const pipe = new DurationPipe();

  it.each([
    [45, '45 min'],
    [60, '1 h'],
    [65, '1 h 05'],
    [95, '1 h 35'],
  ])('formate %i minutes en « %s »', (minutes, expected) => {
    expect(pipe.transform(minutes)).toBe(expected);
  });
});

describe('TimeUntilPipe', () => {
  const pipe = new TimeUntilPipe();
  const now = new Date('2026-03-10T23:00');

  it.each([
    ['2026-03-10T23:40', 'dans 40 minutes'],
    ['2026-03-11T07:00', 'demain'],
    ['2026-03-15T07:00', 'dans 5 jours'],
    ['2026-03-10T22:59', 'déjà parti'],
  ])('décrit le départ %s par « %s »', (departure, expected) => {
    expect(pipe.transform(departure, now)).toBe(expected);
  });

  it('compte en heures dans la même journée', () => {
    expect(pipe.transform('2026-03-10T18:00', new Date('2026-03-10T08:00'))).toBe('dans 10 heures');
  });
});

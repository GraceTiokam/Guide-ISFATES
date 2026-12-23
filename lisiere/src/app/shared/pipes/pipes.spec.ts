import { CoordonneesPipe } from './coordonnees.pipe';
import { DistancePipe } from './distance.pipe';

describe('pipes', () => {
  it.each([
    [3, '10 m'],
    [347, '350 m'],
    [960, '1 km'],
    [2440, '2,4 km'],
    [18_300, '18 km'],
  ])('affiche %d m comme « %s »', (metres, attendu) => {
    expect(new DistancePipe().transform(metres)).toBe(attendu);
  });

  it('affiche les points cardinaux', () => {
    expect(new CoordonneesPipe().transform({ latitude: 49.11934, longitude: -1.5 })).toBe(
      '49,1193° N, 1,5000° O',
    );
  });
});

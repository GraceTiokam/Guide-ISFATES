import { distanceEnKm } from './distance';

describe('distanceEnKm', () => {
  it('mesure environ 60 km entre les gares de Metz et de Sarrebruck', () => {
    const metz = { latitude: 49.1099, longitude: 6.1773 };
    const sarrebruck = { latitude: 49.2408, longitude: 6.9903 };
    expect(distanceEnKm(metz, sarrebruck)).toBeCloseTo(60.8, 0);
  });
});

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { RideFormModel, toFormModel } from './ride-form.model';
import { rideFormSchema } from './ride-form.schema';

const NOW = new Date('2026-03-10T12:00');
const VALID: RideFormModel = {
  from: 'metz',
  to: 'sarrebruck',
  date: '2026-03-11',
  time: '08:00',
  seats: 3,
  price: 5,
  meetingPoint: 'Gare de Metz',
  note: '',
};

function createForm(model: RideFormModel, bookedSeats = 0) {
  return TestBed.runInInjectionContext(() =>
    form(signal(model), rideFormSchema({ now: () => NOW, bookedSeats: () => bookedSeats })),
  );
}

describe('rideFormSchema', () => {
  it('accepte un trajet complet, même gratuit', () => {
    expect(createForm(VALID)().valid()).toBe(true);
    expect(createForm({ ...VALID, price: 0 })().valid()).toBe(true);
  });

  it('exige tous les champs sauf le mot aux passagers', () => {
    const rideForm = createForm(toFormModel());
    const fields = [
      rideForm.from,
      rideForm.to,
      rideForm.date,
      rideForm.time,
      rideForm.price,
      rideForm.meetingPoint,
    ];
    for (const field of fields) {
      expect(field().errors()[0].kind).toBe('required');
    }
    expect(rideForm.note().valid()).toBe(true);
  });

  it.each([
    ['to', { to: 'metz' }, 'sameCity'],
    ['date', { date: '2026-03-09' }, 'pastDate'],
    ['time', { date: '2026-03-10', time: '11:59' }, 'pastTime'],
    ['price', { price: -1 }, 'min'],
    ['price', { price: 8 }, 'max'],
    ['meetingPoint', { meetingPoint: '  ici  ' }, 'tooVague'],
    ['note', { note: 'a'.repeat(201) }, 'maxLength'],
  ] as const)('refuse %s avec %o', (field, change, kind) => {
    const rideForm = createForm({ ...VALID, ...change });
    expect(
      rideForm[field]()
        .errors()
        .map((error) => error.kind),
    ).toEqual([kind]);
  });

  it('adapte le plafond de prix quand la destination change', () => {
    const rideForm = createForm({ ...VALID, price: 10 });
    expect(rideForm.price().valid()).toBe(false);
    rideForm.from().value.set('nancy');
    expect(rideForm.price().valid()).toBe(true);
  });

  it('verrouille le parcours et le minimum de places après une réservation', () => {
    const rideForm = createForm({ ...VALID, seats: 1 }, 2);
    expect(rideForm.from().disabled()).toBe(true);
    expect(rideForm.seats().valid()).toBe(false);
  });
});

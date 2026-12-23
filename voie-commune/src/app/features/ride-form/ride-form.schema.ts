import {
  SchemaFn,
  disabled,
  max,
  maxLength,
  min,
  required,
  validate,
} from '@angular/forms/signals';
import { toDayString } from '../../core/utils/date.utils';
import { MAX_SEATS, maxPrice } from '../../core/utils/ride.rules';
import { RideFormModel } from './ride-form.model';

const MIN_MEETING_POINT_LENGTH = 5;

/** Informations extérieures au formulaire dont dépendent certaines règles. */
export interface RideFormContext {
  readonly now: () => Date;
  /** Passagers déjà inscrits : 0 pour un nouveau trajet. */
  readonly bookedSeats: () => number;
}

/** Règles de validation du trajet, séparées du composant pour être lues et testées seules. */
export function rideFormSchema({ now, bookedSeats }: RideFormContext): SchemaFn<RideFormModel> {
  return (path) => {
    const routeIsLocked = () =>
      bookedSeats() > 0 && 'Des passagers ont réservé : le parcours ne peut plus changer.';
    disabled(path.from, routeIsLocked);
    disabled(path.to, routeIsLocked);

    required(path.from, { message: 'Choisis la ville de départ.' });
    required(path.to, { message: 'Choisis la destination.' });
    validate(path.to, ({ value, valueOf }) =>
      value() && value() === valueOf(path.from)
        ? { kind: 'sameCity', message: 'La destination doit être différente du départ.' }
        : undefined,
    );

    required(path.date, { message: 'Indique la date du départ.' });
    validate(path.date, ({ value }) =>
      value() && value() < toDayString(now())
        ? { kind: 'pastDate', message: 'Cette date est déjà passée.' }
        : undefined,
    );

    required(path.time, { message: 'Indique l’heure du départ.' });
    validate(path.time, ({ value, valueOf }) => {
      const isToday = valueOf(path.date) === toDayString(now());
      return isToday && value() && new Date(`${valueOf(path.date)}T${value()}`) <= now()
        ? { kind: 'pastTime', message: 'Cette heure est déjà passée aujourd’hui.' }
        : undefined;
    });

    min(path.seats, () => Math.max(1, bookedSeats()));
    max(path.seats, MAX_SEATS);

    required(path.price, { message: 'Indique une participation, ou 0 si c’est gratuit.' });
    min(path.price, 0, { message: 'La participation ne peut pas être négative.' });
    // Le plafond suit la distance : il change dès que l'une des villes change.
    max(path.price, ({ valueOf }) => maxPrice(valueOf(path.from), valueOf(path.to)), {
      message: ({ valueOf }) =>
        `Au plus ${maxPrice(valueOf(path.from), valueOf(path.to))} € sur ce parcours : on partage les frais, sans bénéfice.`,
    });

    required(path.meetingPoint, { message: 'Précise le point de rendez-vous.' });
    validate(path.meetingPoint, ({ value }) =>
      value() && value().trim().length < MIN_MEETING_POINT_LENGTH
        ? { kind: 'tooVague', message: 'Sois plus précis, par exemple « Gare, sortie nord ».' }
        : undefined,
    );
    maxLength(path.meetingPoint, 80, { message: '80 caractères au maximum.' });
    maxLength(path.note, 200, { message: '200 caractères au maximum.' });
  };
}

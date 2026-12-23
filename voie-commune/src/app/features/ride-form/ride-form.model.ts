import { CityId } from '../../core/models/city.model';
import { Ride, RideDraft } from '../../core/models/ride.model';

/** Valeurs telles que les manipulent les champs, y compris encore vides. */
export interface RideFormModel {
  from: CityId | '';
  to: CityId | '';
  date: string;
  time: string;
  seats: number;
  price: number | null;
  meetingPoint: string;
  note: string;
}

export function toFormModel(ride?: Ride): RideFormModel {
  const [date, time] = ride?.departure.split('T') ?? ['', ''];
  return {
    from: ride?.from ?? '',
    to: ride?.to ?? '',
    date,
    time,
    seats: ride?.seats ?? 3,
    price: ride?.price ?? null,
    meetingPoint: ride?.meetingPoint ?? '',
    note: ride?.note ?? '',
  };
}

/** Renvoie `null` tant que les champs indispensables ne sont pas remplis. */
export function toRideDraft(model: RideFormModel): RideDraft | null {
  const { from, to, date, time, seats, price } = model;
  if (!from || !to || !date || !time || price === null) {
    return null;
  }
  return {
    from,
    to,
    departure: `${date}T${time}`,
    seats,
    price,
    meetingPoint: model.meetingPoint.trim(),
    note: model.note.trim(),
  };
}

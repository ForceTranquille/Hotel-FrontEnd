import { ReservationStatus } from './reservation-status.enum';

export type UpdateReservationStatus =
  | ReservationStatus.Booked
  | ReservationStatus.CheckedIn
  | ReservationStatus.CheckedOut
  | ReservationStatus.Cancelled
  | ReservationStatus.Completed;

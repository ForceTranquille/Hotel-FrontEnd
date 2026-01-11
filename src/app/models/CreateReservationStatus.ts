import { ReservationStatus } from './reservation-status.enum';

// Tous les statuts sont valides pour la création si tu veux
export type CreateReservationStatus =
  | ReservationStatus.Booked
  | ReservationStatus.CheckedIn
  | ReservationStatus.CheckedOut
  | ReservationStatus.Cancelled
  | ReservationStatus.Completed;

import { ReservationStatus } from './reservation-status.enum';

export interface Client {
  id: string;
  fullName: string;
}

export interface Room {
  id: string;
  number: string;
  type?: string;
  price: number;        // ✅ price obligatoire
  status?: string;
}


export type CreateReservationStatus =
  ReservationStatus.Booked |
  ReservationStatus.Cancelled |
  ReservationStatus.Completed;

export interface Reservation {
  id: string;
  client: Client;
  room: Room;
  startDate: string;
  nights: number;
  endDate?: string;
  status: ReservationStatus;
  price: number;
}

export interface CreateReservation {
  clientId: string;
  preferredRoomId: string;
  startDate: string;
  nights: number;
  price: number;
  status: CreateReservationStatus;
}

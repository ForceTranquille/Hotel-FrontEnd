import { ReservationStatus } from './reservation-status.enum';
import { CreateReservationStatus } from './CreateReservationStatus';
import { UpdateReservationStatus } from './UpdateReservationStatus';

export interface Client {
  id: string;
  fullName: string;
}

export interface Room {
  id: string;
  number: string;
  type?: string;
  price: number;
}

// Interface pour la création
export interface CreateReservation {
  clientId: string;
  preferredRoomId?: string | null;
  startDate: string;
  nights: number;
  price: number;
  status: string; // ⚡ string pour envoyer à .NET
}



// Interface pour la mise à jour

 // <-- changer ici
export interface UpdateReservation {
  clientId?: string;
  roomId?: string | null;
  startDate?: string;
  nights?: number;
  price?: number;
  status?: string; // <-- string, pas enum
}





// Interface pour les réservations récupérées
export interface Reservation {
  id: string;
  client: Client;
  room: Room;
  startDate: string;
  endDate: string;
  nights: number;
  status: ReservationStatus;
  price: number;
}

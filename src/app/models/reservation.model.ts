export interface Reservation {
  id: string;
  client: { id: string; fullName: string };
  room: { id: string; number: string; type: string };
  startDate: string;
  nights: number;
  endDate?: string;
  status: 'Booked' | 'CheckedIn' | 'CheckedOut' | 'Cancelled' | 'Completed';
  price: number;
}

export interface CreateReservation {
  clientId: string;
  preferredRoomId: string;
  startDate: string;
  nights: number;
  price: number;
  status: 'Booked' | 'Cancelled' | 'Completed';
}

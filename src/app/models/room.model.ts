export interface Room {
  id: string;           // obligatoire
  number: string;
  type: string;
  pricePerNight: number;
  description?: string | null;
}

export interface CreateRoom {
  number: string;
  type: string;
  pricePerNight: number;
  description?: string;
}

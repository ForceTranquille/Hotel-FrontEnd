export interface Room {
  id: string;
  roomNumber: string;
  type: string;
  price: number;
  status: 'Available' | 'Occupied' | 'Maintenance';
}

export interface CreateRoom {
  roomNumber: string;
  type: string;
  price: number;
  status: 'Available' | 'Occupied' | 'Maintenance';
}

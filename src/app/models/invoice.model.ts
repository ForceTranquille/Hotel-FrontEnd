export interface Invoice {
  id: string;
  clientId: string;
  reservationId?: string;
  createdAt: string;
  totalAmount: number;
  isPaid: boolean;
}

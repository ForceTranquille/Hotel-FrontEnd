export interface CreatePayment {
  invoiceId: string;
  amount: number;
  paymentReference?: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  paidAt: string;
}

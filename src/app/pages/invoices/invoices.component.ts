import { environment } from '../../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { saveAs } from 'file-saver';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

interface Invoice {
  id: string;
  clientId: string;
  reservationId?: string;
  createdAt: string;
  totalAmount: number;
  isPaid: boolean;
}

interface Client {
  id: string;
  fullName: string;
}

interface Reservation {
  id: string;
  clientId: string;
  totalAmount: number;
  reservationNumber: string;
}

interface ApiReservation {
  id: string;
  client: string;
  room: string;
  startDate: string;
  endDate: string;
  nights: number;
  status: string;
  price: number;
}

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss'],
})
export class InvoicesComponent implements OnInit {
  invoices: Invoice[] = [];
  clients: Client[] = [];
  reservations: Reservation[] = [];

  filtered: Invoice[] = [];
  search = '';
  statusFilter = '';

  // Création
  newInvoice = { clientId: '', reservationId: '', totalAmount: 0 };

  // Édition inline
  editingInvoice: Invoice | null = null;

  // Paiement
  payingInvoice: Invoice | null = null;
  paymentAmount = 0;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadClientsAndReservations();
  }

  getClientName(clientId: string): string {
    return this.clients.find(c => c.id === clientId)?.fullName ?? '';
  }

  getReservationNumber(reservationId: string | null | undefined): string {
    return this.reservations.find(r => r.id === reservationId)?.reservationNumber ?? '';
  }

  // ================= Load clients & reservations =================
  loadClientsAndReservations() {
    this.http.get<Client[]>(`${environment.apiUrl}/Clients`).subscribe(clients => {
      this.clients = clients;

      this.http.get<{ data: ApiReservation[] }>(`${environment.apiUrl}/Reservations`).subscribe(res => {
        this.reservations = (res.data ?? []).map((r: ApiReservation) => ({
          id: r.id,
          clientId: this.clients.find(c => c.fullName === r.client)?.id ?? '',
          reservationNumber: r.room,
          totalAmount: r.price
        }));

        this.loadInvoices();
      });
    });
  }

  loadInvoices() {
    this.http.get<Invoice[]>(`${environment.apiUrl}/Invoices`).subscribe({
      next: res => {
        this.invoices = res;
        this.applyFilters();
      },
      error: () => alert('Erreur lors du chargement des factures'),
    });
  }

  // ================= Filtrage =================
  applyFilters() {
    const term = this.search.toLowerCase();
    this.filtered = this.invoices.filter(i =>
      (this.clients.find(c => c.id === i.clientId)?.fullName.toLowerCase().includes(term) ?? false) &&
      (this.statusFilter
        ? this.statusFilter === 'Paid'
          ? i.isPaid
          : !i.isPaid
        : true)
    );
  }

  // ================= Export CSV =================
  exportCSV() {
    const csv = [
      ['Client', 'Réservation', 'Date', 'Montant', 'Statut'],
      ...this.filtered.map(i => [
        this.getClientName(i.clientId),
        this.getReservationNumber(i.reservationId),
        i.createdAt,
        i.totalAmount,
        i.isPaid ? 'Payée' : 'En attente',
      ])
    ].map(row => row.join(',')).join('\n');

    saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'invoices.csv');
  }

  // ================= Création =================
  get filteredReservations(): Reservation[] {
    if (!this.newInvoice.clientId) return this.reservations;
    return this.reservations.filter(r => r.clientId === this.newInvoice.clientId);
  }

  updateAmount() {
    const res = this.reservations.find(r => r.id === this.newInvoice.reservationId);
    this.newInvoice.totalAmount = res ? res.totalAmount : 0;
  }

  createInvoice() {
    if (!this.newInvoice.clientId || !this.newInvoice.reservationId) {
      alert('Veuillez sélectionner un client et une réservation');
      return;
    }

    const payload = {
      clientId: this.newInvoice.clientId,
      reservationId: this.newInvoice.reservationId,
      totalAmount: this.newInvoice.totalAmount
    };

    this.http.post(`${environment.apiUrl}/Invoices`, payload).subscribe({
      next: () => {
        alert('Facture créée avec succès !');
        this.newInvoice = { clientId: '', reservationId: '', totalAmount: 0 };
        this.loadInvoices();
      },
      error: () => alert('Erreur lors de la création de la facture')
    });
  }

  // ================= Edition Inline =================
  openEdit(invoice: Invoice) {
    this.editingInvoice = { ...invoice };
  }

  cancelEdit() {
    this.editingInvoice = null;
  }

  saveEdit() {
    if (!this.editingInvoice) return;

    this.http.put(`${environment.apiUrl}/Invoices/${this.editingInvoice.id}`, {
      totalAmount: this.editingInvoice.totalAmount,
      isPaid: this.editingInvoice.isPaid
    }).subscribe({
      next: () => {
        const index = this.invoices.findIndex(i => i.id === this.editingInvoice!.id);
        if (index !== -1) this.invoices[index] = { ...this.editingInvoice! };
        this.applyFilters();
        this.editingInvoice = null;
      },
      error: () => alert('Erreur lors de la mise à jour')
    });
  }

  // ================= Paiement =================
  openPaymentModal(invoice: Invoice) {
    this.payingInvoice = invoice;
    this.paymentAmount = invoice.totalAmount;
  }

  closePaymentModal() {
    this.payingInvoice = null;
    this.paymentAmount = 0;
  }

  confirmPayment() {
    if (!this.payingInvoice) return;

    const dto = {
      invoiceId: this.payingInvoice.id,
      amount: this.paymentAmount,
      paidAt: new Date().toISOString()
    };

    this.http.post(`${environment.apiUrl}/Payments`, dto).subscribe({
      next: () => {
        alert('Paiement effectué !');
        this.closePaymentModal();
        this.loadInvoices();
      },
      error: () => alert('Erreur lors du paiement')
    });
  }

  // ================= Suppression =================
  deleteInvoice(id: string) {
    if (!confirm('Voulez-vous vraiment supprimer cette facture ?')) return;
    this.http.delete(`${environment.apiUrl}/Invoices/${id}`).subscribe({
      next: () => {
        this.invoices = this.invoices.filter(i => i.id !== id);
        this.applyFilters();
      },
      error: () => alert('Erreur lors de la suppression')
    });
  }
}

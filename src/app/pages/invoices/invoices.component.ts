import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { saveAs } from 'file-saver';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

interface Invoice {
  id: string;
  clientId: string;
  reservationId: string | null;
  createdAt: string;
  totalAmount: number;
  isPaid: boolean;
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
  filtered: Invoice[] = [];
  search = '';
  statusFilter = '';

  // Modals
  creatingInvoice = false;
  editingInvoice: Invoice | null = null;
  payingInvoice: Invoice | null = null;

  // Formulaire création
  newInvoice = { clientId: '', reservationId: '', totalAmount: 0 };
  paymentAmount = 0;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  // Chargement factures
  loadInvoices() {
    this.http.get<Invoice[]>('http://localhost:5204/api/Invoices').subscribe({
      next: (res) => {
        this.invoices = res;
        this.applyFilters();
      },
      error: () => alert('Erreur lors du chargement des factures'),
    });
  }

  // Filtrage
  applyFilters() {
    const term = this.search.toLowerCase();
    this.filtered = this.invoices.filter(
      (i) =>
        i.clientId.toLowerCase().includes(term) &&
        (this.statusFilter
          ? this.statusFilter === 'Paid'
            ? i.isPaid
            : !i.isPaid
          : true)
    );
  }

  // Export CSV
  exportCSV() {
    const csv = [
      ['Client', 'Réservation', 'Date', 'Montant', 'Statut'],
      ...this.filtered.map((i) => [
        i.clientId,
        i.reservationId ?? '',
        i.createdAt,
        i.totalAmount,
        i.isPaid ? 'Payée' : 'En attente',
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'invoices.csv');
  }

  // Supprimer facture
  deleteInvoice(id: string) {
    if (!confirm('Voulez-vous vraiment supprimer cette facture ?')) return;

    this.http.delete(`http://localhost:5204/api/Invoices/${id}`).subscribe({
      next: () => {
        this.invoices = this.invoices.filter((i) => i.id !== id);
        this.applyFilters();
      },
      error: () => alert('Erreur lors de la suppression'),
    });
  }

  // ---------- Création ----------
  openCreateModal() {
    this.creatingInvoice = true;
    this.newInvoice = { clientId: '', reservationId: '', totalAmount: 0 };
  }

  closeCreateModal() {
    this.creatingInvoice = false;
  }

  createInvoice() {
    if (!this.newInvoice.clientId || this.newInvoice.totalAmount <= 0) {
      alert('Veuillez remplir le client et le montant');
      return;
    }

    this.http.post('http://localhost:5204/api/Invoices', this.newInvoice).subscribe({
      next: () => {
        alert('Facture créée !');
        this.closeCreateModal();
        this.loadInvoices();
      },
      error: () => alert('Erreur lors de la création de la facture'),
    });
  }

  // ---------- Edition ----------
  openEditModal(invoice: Invoice) {
    this.editingInvoice = { ...invoice };
  }

  closeEditModal() {
    this.editingInvoice = null;
  }

  saveEdit() {
    if (!this.editingInvoice) return;

    this.http
      .put(`http://localhost:5204/api/Invoices/${this.editingInvoice.id}`, {
        totalAmount: this.editingInvoice.totalAmount,
        isPaid: this.editingInvoice.isPaid,
      })
      .subscribe({
        next: () => {
          const index = this.invoices.findIndex((i) => i.id === this.editingInvoice!.id);
          if (index !== -1) this.invoices[index] = { ...this.editingInvoice! };
          this.applyFilters();
          this.closeEditModal();
        },
        error: () => alert('Erreur lors de la mise à jour'),
      });
  }

  // ---------- Paiement ----------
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
      paidAt: new Date().toISOString(),
    };

    this.http.post(`http://localhost:5204/api/Payments`, dto).subscribe({
      next: () => {
        alert('Paiement effectué !');
        this.closePaymentModal();
        this.loadInvoices();
      },
      error: () => alert('Erreur lors du paiement'),
    });
  }
}

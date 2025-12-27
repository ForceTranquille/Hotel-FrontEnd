import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';
import { saveAs } from 'file-saver';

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
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule, SidebarComponent],
})
export class InvoicesComponent implements OnInit {
  invoices: Invoice[] = [];
  filtered: Invoice[] = [];
  search = '';
  statusFilter = '';

  // Pour le modal d'édition
  editingInvoice: Invoice | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices() {
    this.http.get<Invoice[]>('http://localhost:5204/api/Invoices').subscribe({
      next: (res) => {
        this.invoices = res;
        this.applyFilters();
      },
      error: () => {
        this.invoices = [];
        this.filtered = [];
        alert('Erreur lors du chargement des factures');
      },
    });
  }

  applyFilters() {
    const term = this.search.toLowerCase();
    this.filtered = this.invoices.filter(
      (i) =>
        i.clientId.toLowerCase().includes(term) &&
        (this.statusFilter ? (this.statusFilter === 'Paid' ? i.isPaid : !i.isPaid) : true)
    );
  }

  exportCSV() {
    const csv = [
      ['Client', 'Reservation', 'Date', 'Montant', 'Statut'],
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

  deleteInvoice(id: string) {
    if (!confirm('Voulez-vous vraiment supprimer cette facture ?')) return;

    this.http.delete(`http://localhost:5204/api/Invoices/${id}`).subscribe({
      next: () => {
        this.invoices = this.invoices.filter((i) => i.id !== id);
        this.applyFilters();
      },
      error: () => alert('Erreur lors de la suppression de la facture'),
    });
  }

  // ----------------- Modal Edition -----------------
  openEditModal(invoice: Invoice) {
    this.editingInvoice = { ...invoice }; // clone pour ne pas modifier directement
  }

  closeModal() {
    this.editingInvoice = null;
  }

  saveModal() {
    if (!this.editingInvoice) return;

    if (this.editingInvoice.totalAmount < 0) {
      alert('Le montant doit être supérieur ou égal à 0');
      return;
    }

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
          this.closeModal();
        },
        error: () => alert('Erreur lors de la mise à jour de la facture'),
      });
  }
}

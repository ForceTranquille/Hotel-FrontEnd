import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpParams } from '@angular/common/http';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

interface Reservation {
  id: string;
  client: string;
  room: string;
  startDate: string;
  endDate: string;
  nights: number;
  status: 'Booked' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  price: number;
}

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, SidebarComponent],
  templateUrl: './reservations.component.html',
  styleUrls: ['./reservations.component.scss']
})
export class ReservationsComponent implements OnInit {

  reservations: Reservation[] = [];
  filtered: Reservation[] = [];
  search = '';
  statusFilter = '';
  dateFrom = '';
  dateTo = '';

  error: string | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadReservations();
  }

  loadReservations() {
    let params = new HttpParams();
    if (this.search) params = params.set('search', this.search);
    if (this.statusFilter) params = params.set('status', this.statusFilter);
    if (this.dateFrom) params = params.set('dateFrom', this.dateFrom);
    if (this.dateTo) params = params.set('dateTo', this.dateTo);

    this.http.get<{ data: Reservation[] }>('http://localhost:5204/api/Reservations', { params }).subscribe({
      next: res => {
        this.reservations = res.data || [];
        this.filtered = [...this.reservations];
      },
      error: err => {
        console.error(err);
        this.error = 'Impossible de charger les réservations';
      }
    });
  }

  applyFilters() {
    this.filtered = this.reservations.filter(r => {
      const matchSearch = !this.search || 
        r.client.toLowerCase().includes(this.search.toLowerCase()) || 
        r.room.toLowerCase().includes(this.search.toLowerCase());
      const matchStatus = !this.statusFilter || r.status === this.statusFilter;
      const sd = r.startDate ? new Date(r.startDate) : null;
      const matchDateFrom = !this.dateFrom || (sd && sd >= new Date(this.dateFrom));
      const matchDateTo = !this.dateTo || (sd && sd <= new Date(this.dateTo));
      return matchSearch && matchStatus && matchDateFrom && matchDateTo;
    });
  }

  deleteReservation(id: string) {
    if (!confirm('Supprimer cette réservation ?')) return;
    this.http.delete(`http://localhost:5204/api/Reservations/${id}`).subscribe({
      next: () => this.loadReservations(),
      error: err => console.error('Erreur suppression', err)
    });
  }
}

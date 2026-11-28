import { environment } from '../../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { saveAs } from 'file-saver';
import { NgApexchartsModule, ApexAxisChartSeries, ApexChart, ApexXAxis, ApexTitleSubtitle } from 'ng-apexcharts';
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

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title: ApexTitleSubtitle;
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule, SidebarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  reservations: Reservation[] = [];
  filtered: Reservation[] = [];
  search = '';
  statusFilter = '';
  dateFrom = '';
  dateTo = '';
  page = 1;
  pageSize = 10;
  totalCount = 0;

  totalRevenue = 0;
  uniqueClients = 0;

  chartOptions: ChartOptions = {
    series: [],
    chart: { type: 'line', height: 350 },
    xaxis: { categories: [] },
    title: { text: '', align: 'left' }
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadReservations(); // chargé automatiquement à l'ouverture
  }

  loadReservations() {
    let params = new HttpParams()
      .set('page', this.page.toString())
      .set('pageSize', this.pageSize.toString());

    if (this.search) params = params.set('search', this.search);
    if (this.statusFilter) params = params.set('status', this.statusFilter);
    if (this.dateFrom) params = params.set('dateFrom', this.dateFrom);
    if (this.dateTo) params = params.set('dateTo', this.dateTo);

    this.http.get<{ data: Reservation[]; totalCount: number }>(
      `${environment.apiUrl}/Reservations`, { params }
    ).subscribe({
      next: (res) => {
        this.reservations = res.data || [];
        this.filtered = [...this.reservations];
        this.totalCount = res.totalCount || 0;
        this.computeStats();
        this.updateChart();
      },
      error: (err) => {
        console.error('Erreur chargement reservations', err);
        this.reservations = [];
        this.filtered = [];
        this.totalCount = 0;
        this.computeStats();
        this.updateChart();
      }
    });
  }

  // Filtrage (search, status, date)
  applyFilters() {
    this.page = 1; // reset page
    this.loadReservations();
  }

  computeStats() {
    this.totalRevenue = this.filtered.reduce((sum, r) => sum + (r.price || 0), 0);
    this.uniqueClients = new Set(this.filtered.map(r => r.client)).size;
  }

  updateChart() {
    const map: Record<string, number> = {};
    this.filtered.forEach(r => {
      const day = r.startDate?.split('T')[0];
      if (day) map[day] = (map[day] || 0) + 1;
    });

    const labels = Object.keys(map).sort();
    const values = labels.map(d => map[d]);

    this.chartOptions = {
      series: [{ name: 'Réservations', data: values }],
      chart: { type: 'line', height: 350 },
      xaxis: { categories: labels },
      title: { text: 'Réservations par jour', align: 'left' }
    };
  }

  exportCSV() {
    const csv = [
      ['Client', 'Chambre', 'Arrivée', 'Départ', 'Statut', 'Prix'],
      ...this.filtered.map(r => [r.client, r.room, r.startDate, r.endDate, r.status, r.price])
    ].map(row => row.join(',')).join('\n');

    saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'reservations.csv');
  }

  // Pagination simple
  goToPage(page: number) {
    this.page = page;
    this.loadReservations();
  }
}

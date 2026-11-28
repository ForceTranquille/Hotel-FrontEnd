import { environment } from '../../../environments/environment';
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { saveAs } from 'file-saver';
import {
  NgApexchartsModule, ApexAxisChartSeries, ApexChart, ApexXAxis, ApexStroke,
  ApexFill, ApexDataLabels, ApexGrid, ApexYAxis
} from 'ng-apexcharts';

type ReservationStatus = 'Booked' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';

interface Reservation {
  id: string;
  client: string;
  room: string;
  startDate: string;
  endDate: string;
  nights: number;
  status: ReservationStatus;
  price: number;
}

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  fill: ApexFill;
  colors: string[];
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  yaxis: ApexYAxis;
};

const STATUS_LABELS: Record<ReservationStatus, string> = {
  Booked: 'Réservée',
  CheckedIn: 'Arrivé',
  CheckedOut: 'Parti',
  Cancelled: 'Annulée',
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, NgApexchartsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  private http = inject(HttpClient);

  reservations: Reservation[] = [];
  filtered: Reservation[] = [];
  search = '';
  statusFilter = '';
  dateFrom = '';
  dateTo = '';
  // Le tableau de bord charge assez de réservations pour des statistiques fiables
  pageSize = 200;
  totalCount = 0;

  totalRevenue = 0;
  uniqueClients = 0;

  totalRooms = 0;
  occupiedRooms = 0;
  occupancyRate: number | null = null;

  statusList = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }));

  chartOptions: ChartOptions = this.buildChart([], []);

  ngOnInit(): void {
    this.loadReservations();
  }

  statusLabel(status: ReservationStatus): string {
    return STATUS_LABELS[status] ?? status;
  }

  loadReservations() {
    let params = new HttpParams().set('page', '1').set('pageSize', this.pageSize.toString());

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
        this.refresh();
      },
      error: (err) => {
        console.error('Erreur chargement réservations', err);
        this.reservations = [];
        this.filtered = [];
        this.totalCount = 0;
        this.refresh();
      }
    });
  }

  applyFilters() {
    this.loadReservations();
  }

  private refresh() {
    this.computeStats();
    this.computeOccupancy();
    this.updateChart();
  }

  private computeStats() {
    const billable = this.filtered.filter(r => r.status !== 'Cancelled');
    this.totalRevenue = billable.reduce((sum, r) => sum + (r.price || 0), 0);
    this.uniqueClients = new Set(this.filtered.map(r => r.client)).size;
  }

  /** Taux réel : chambres occupées aujourd'hui / chambres enregistrées. */
  private computeOccupancy() {
    this.http.get<unknown[]>(`${environment.apiUrl}/Rooms`).subscribe({
      next: (rooms) => {
        this.totalRooms = rooms?.length ?? 0;
        const today = new Date();
        const occupied = new Set(
          this.reservations
            .filter(r => r.status !== 'Cancelled'
              && new Date(r.startDate) <= today
              && new Date(r.endDate) > today)
            .map(r => r.room)
        );
        this.occupiedRooms = occupied.size;
        this.occupancyRate = this.totalRooms
          ? Math.round((this.occupiedRooms / this.totalRooms) * 100)
          : null;
      },
      error: () => (this.occupancyRate = null)
    });
  }

  private updateChart() {
    const map: Record<string, number> = {};
    this.filtered.forEach(r => {
      const day = r.startDate?.split('T')[0];
      if (day) map[day] = (map[day] || 0) + 1;
    });

    const days = Object.keys(map).sort();
    const labels = days.map(d => new Date(d + 'T00:00:00').toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' }));
    this.chartOptions = this.buildChart(labels, days.map(d => map[d]));
  }

  private buildChart(labels: string[], values: number[]): ChartOptions {
    return {
      series: [{ name: 'Arrivées', data: values }],
      chart: { type: 'area', height: 280, toolbar: { show: false }, fontFamily: 'Inter, sans-serif', zoom: { enabled: false } },
      xaxis: { categories: labels, labels: { rotate: 0, hideOverlappingLabels: true, style: { colors: '#6b7280' } }, axisBorder: { show: false }, tickAmount: 6 },
      stroke: { curve: 'smooth', width: 2 },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.35, opacityTo: 0.02 } },
      colors: ['#4f46e5'],
      dataLabels: { enabled: false },
      grid: { borderColor: '#eef0f3', strokeDashArray: 4 },
      yaxis: { min: 0, forceNiceScale: true, decimalsInFloat: 0, labels: { style: { colors: '#6b7280' } } }
    };
  }

  exportCSV() {
    const csv = [
      ['Client', 'Chambre', 'Arrivée', 'Départ', 'Statut', 'Prix'],
      ...this.filtered.map(r => [r.client, r.room, r.startDate, r.endDate, this.statusLabel(r.status), r.price])
    ].map(row => row.join(',')).join('\n');

    saveAs(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), 'reservations.csv');
  }
}

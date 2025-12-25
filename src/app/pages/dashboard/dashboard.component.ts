import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { saveAs } from 'file-saver';
import { NgApexchartsModule, ApexAxisChartSeries, ApexChart, ApexXAxis, ApexTitleSubtitle } from 'ng-apexcharts';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

interface Reservation {
  id: string;
  client: string;
  room: string;
  startDate: string;
  endDate: string;
  status: 'Booked' | 'CheckedIn' | 'CheckedOut' | 'Cancelled';
  price: number;
}

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title: ApexTitleSubtitle; // obligatoire
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, NgApexchartsModule, SidebarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  reservations: Reservation[] = [];
  filtered: Reservation[] = [];
  search = '';
  statusFilter = '';
  roomFilter = '';
  totalRevenue = 0;
  uniqueClients = 0;

  chartOptions!: ChartOptions;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations() {
    this.http.get<any>('http://localhost:5204/api/Reservations').subscribe({
      next: (data) => {
        this.reservations = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
          ? data.data
          : [];
        this.applyFilters();
      },
      error: () => {
        this.reservations = [];
        this.filtered = [];
        this.computeStats();
        this.updateChart();
      }
    });
  }

  applyFilters() {
    this.filtered = this.reservations.filter(r => {
      const matchSearch = !this.search ||
        r.client.toLowerCase().includes(this.search.toLowerCase()) ||
        r.room.toLowerCase().includes(this.search.toLowerCase());

      const matchStatus = !this.statusFilter || r.status === this.statusFilter;
      const matchRoom = !this.roomFilter || r.room === this.roomFilter;

      const sd = r.startDate ? new Date(r.startDate) : null;
      return (!this.dateFrom || (sd && sd >= new Date(this.dateFrom))) &&
             (!this.dateTo || (sd && sd <= new Date(this.dateTo))) &&
             matchSearch && matchStatus && matchRoom;
    });

    this.computeStats();
    this.updateChart();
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

  dateFrom = '';
  dateTo = '';
}

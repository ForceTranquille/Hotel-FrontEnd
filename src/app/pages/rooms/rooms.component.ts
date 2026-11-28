import { environment } from '../../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

interface Room {
  id: string;
  number: string;
  type: string;
  pricePerNight: number;
  description?: string;
  status: 'Available' | 'Occupied' | 'Maintenance';
}

@Component({
  selector: 'app-rooms',
  templateUrl: './rooms.component.html',
  styleUrls: ['./rooms.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule, SidebarComponent]
})
export class RoomsComponent implements OnInit {

  rooms: Room[] = [];
  filtered: Room[] = [];
  search = '';
  statusFilter: '' | 'Available' | 'Occupied' | 'Maintenance' = '';
  error = '';
  form: { number?: string; type?: string; pricePerNight?: number; description?: string; status?: Room['status']; id?: string } = {};

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadRooms();
  }

  loadRooms() {
    this.http.get<Room[]>(`${environment.apiUrl}/Rooms`)
      .subscribe({
        next: (res) => {
          this.rooms = res.map(r => ({
            ...r,
            pricePerNight: Number(r.pricePerNight),
            status: r.status || 'Available'
          }));
          this.applyFilters();
        },
        error: () => {
          this.rooms = [];
          this.filtered = [];
          this.error = 'Erreur lors du chargement des chambres';
        }
      });
  }

  applyFilters() {
    const term = this.search.toLowerCase();
    this.filtered = this.rooms.filter(r =>
      (r.number.toLowerCase().includes(term) || r.type.toLowerCase().includes(term)) &&
      (this.statusFilter ? r.status === this.statusFilter : true)
    );
  }

  create() {
    // Validation stricte
    if (!this.form.number || !this.form.type || this.form.pricePerNight == null) {
      this.error = 'Tous les champs obligatoires doivent être remplis.';
      return;
    }
    this.error = '';

    const payload = {
      number: this.form.number,
      type: this.form.type,
      pricePerNight: Number(this.form.pricePerNight),
      description: this.form.description || '',
      status: this.form.status || 'Available'
    };

    if (this.form.id) {
      // Edition
      this.http.put<Room>(`${environment.apiUrl}/Rooms/${this.form.id}`, payload)
        .subscribe({
          next: (updatedRoom) => {
            const index = this.rooms.findIndex(r => r.id === updatedRoom.id);
            if (index > -1) this.rooms[index] = updatedRoom;
            this.applyFilters();
            this.form = {};
          },
          error: () => {
            this.error = 'Erreur lors de la mise à jour de la chambre.';
          }
        });
    } else {
      // Création
      this.http.post<Room>(`${environment.apiUrl}/Rooms`, payload)
        .subscribe({
          next: (newRoom) => {
            this.rooms.push(newRoom);
            this.applyFilters();
            this.form = {};
          },
          error: () => {
            this.error = 'Erreur lors de la création de la chambre.';
          }
        });
    }
  }

  editRoom(id: string) {
    const room = this.rooms.find(r => r.id === id);
    if (!room) return;
    this.form = { ...room };
  }

  deleteRoom(id: string) {
    if (!confirm('Voulez-vous vraiment supprimer cette chambre ?')) return;

    this.http.delete(`${environment.apiUrl}/Rooms/${id}`)
      .subscribe({
        next: () => {
          this.rooms = this.rooms.filter(r => r.id !== id);
          this.applyFilters();
        },
        error: () => {
          this.error = 'Erreur lors de la suppression.';
        }
      });
  }
}

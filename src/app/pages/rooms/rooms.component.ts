import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../../services/room.service';
import { Room, CreateRoom } from '../../models/room.model';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rooms.component.html',
  styleUrls: ['./rooms.component.scss'],
})
export class RoomsComponent implements OnInit {
  rooms: Room[] = [];
  filtered: Room[] = []; // Tableau affiché
  search = '';
  statusFilter = '';

  // Formulaire création
  form: CreateRoom = {
    roomNumber: '',
    type: '',
    price: 100,
    status: 'Available',
  };

  error: string | null = null;

  constructor(private roomService: RoomService) {}

  ngOnInit() {
    this.load();
  }

  // Charger les chambres
  load() {
    this.roomService.getRooms().subscribe({
      next: (res) => {
        this.rooms = res.data || [];
        this.filtered = [...this.rooms]; // tableau affiché
      },
      error: (err) => {
        console.error('Erreur chargement chambres', err);
        this.rooms = [];
        this.filtered = [];
      },
    });
  }

  // Créer une chambre
  create() {
    if (!this.form.roomNumber || !this.form.type) {
      this.error = 'Numéro et type de chambre obligatoires';
      return;
    }

    const payload: CreateRoom = { ...this.form };

    this.roomService.create(payload).subscribe({
      next: () => {
        this.load(); // Recharge le tableau
        this.resetForm(); // Réinitialise le formulaire
        this.error = null;
      },
      error: (err: any | HttpErrorResponse) => {
        this.error = err.error?.message || 'Erreur création chambre';
      },
    });
  }

  // Supprimer une chambre
  delete(id: string) {
    if (!confirm('Supprimer cette chambre ?')) return;

    this.roomService.delete(id).subscribe({
      next: () => this.load(),
    });
  }

  // Appliquer les filtres
  applyFilters() {
    this.filtered = this.rooms.filter(
      (r) =>
        (!this.search ||
          r.roomNumber.toLowerCase().includes(this.search.toLowerCase()) ||
          r.type.toLowerCase().includes(this.search.toLowerCase())) &&
        (!this.statusFilter || r.status === this.statusFilter)
    );
  }

  // Réinitialiser le formulaire
  resetForm() {
    this.form = {
      roomNumber: '',
      type: '',
      price: 100,
      status: 'Available',
    };
  }
}

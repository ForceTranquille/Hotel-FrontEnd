import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ReservationsService } from '../../services/reservations.service';
import { ClientsService } from '../../services/client.service';
import { RoomService } from '../../services/room.service';

import { Client } from '../../models/client.model';
import { Room } from '../../models/room.model';
import {
  Reservation,
  CreateReservation,
  UpdateReservation
} from '../../models/reservation.model';

import { ReservationStatus } from '../../models/reservation-status.enum';
import { SidebarComponent } from '../../components/sidebar/sidebar.component';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, SidebarComponent],
  templateUrl: './reservations.component.html',
  styleUrls: ['./reservations.component.scss'],
})
export class ReservationsComponent implements OnInit {

  // ================== DATA ==================
  clients: Client[] = [];
  rooms: Room[] = [];
  reservations: Reservation[] = [];
  filtered: Reservation[] = [];

  // ================== FORM ==================
  selectedClientId: string | null = null;
  selectedRoomId: string | null = null;
  startDate = '';
  nights = 1;
  price = 0;
  status: ReservationStatus = ReservationStatus.Booked;

  editReservationId: string | null = null;

  createStatusOptions = [
    ReservationStatus.Booked,
    ReservationStatus.Cancelled,
    ReservationStatus.CheckedIn,
    ReservationStatus.CheckedOut,
    ReservationStatus.Completed
  ];

  updateStatusOptions = Object.values(ReservationStatus);

  constructor(
    private reservationsService: ReservationsService,
    private clientsService: ClientsService,
    private roomService: RoomService
  ) {}

  // ================== INIT ==================
  ngOnInit(): void {
    this.loadClients();
    this.loadRooms();
    this.loadReservations();
  }

  // ================== LOAD ==================
  loadClients(): void {
    this.clientsService.getAll().subscribe(data => {
      this.clients = data;
    });
  }

  loadRooms(): void {
    this.roomService.getRooms().subscribe(data => {
      this.rooms = data;
    });
  }

  loadReservations(): void {
    this.reservationsService.getReservations().subscribe(res => {
      this.reservations = res.data;
      this.filtered = [...this.reservations];
    });
  }

  // ================== PRICE ==================
  updatePrice(): void {
    const room = this.rooms.find(r => r.id === this.selectedRoomId);
    this.price = room ? room.pricePerNight * this.nights : 0;
  }

  // ================== AVAILABILITY ==================
  isRoomAvailable(roomId: string): boolean {
    if (!this.startDate || this.nights <= 0) return true;

    const start = new Date(this.startDate);
    const end = new Date(start);
    end.setDate(start.getDate() + this.nights);

    return !this.reservations.some(r => {
      // même chambre ?
      if (r.room.id !== roomId) return false;

      // ⚠️ ignore la réservation en cours d’édition
      if (this.editReservationId && r.id === this.editReservationId) {
        return false;
      }

      const rStart = new Date(r.startDate);
      const rEnd = new Date(rStart);
      rEnd.setDate(rStart.getDate() + r.nights);

      // chevauchement
      return start < rEnd && end > rStart;
    });
  }

  // ================== EDIT ==================
  editReservation(r: Reservation): void {
    this.editReservationId = r.id;
    this.selectedClientId = r.client.id;
    this.selectedRoomId = r.room.id;
    this.startDate = r.startDate.split('T')[0];
    this.nights = r.nights;
    this.price = r.price;
    this.status = r.status;
  }

  // ================== RESET ==================
  resetForm(): void {
    this.editReservationId = null;
    this.selectedClientId = null;
    this.selectedRoomId = null;
    this.startDate = '';
    this.nights = 1;
    this.price = 0;
    this.status = ReservationStatus.Booked;
  }

  // ================== SAVE ==================
  saveReservation(): void {
    if (!this.selectedClientId || !this.selectedRoomId || !this.startDate) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (!this.isRoomAvailable(this.selectedRoomId)) {
      alert('Cette chambre est indisponible pour les dates choisies');
      return;
    }

    // ---------- UPDATE ----------
    if (this.editReservationId) {
      const payload: UpdateReservation = {
        clientId: this.selectedClientId,
        roomId: this.selectedRoomId,
        startDate: new Date(this.startDate).toISOString(),
        nights: this.nights,
        price: this.price,
        status: this.status,
      };

      this.reservationsService
        .update(this.editReservationId, payload)
        .subscribe(() => {
          this.loadReservations();
          this.resetForm();
        });
    }

    // ---------- CREATE ----------
    else {
      const payload: CreateReservation = {
        clientId: this.selectedClientId,
        preferredRoomId: this.selectedRoomId,
        startDate: new Date(this.startDate).toISOString(),
        nights: this.nights,
        price: this.price,
        status: this.status,
      };

      this.reservationsService.create(payload).subscribe(() => {
        this.loadReservations();
        this.resetForm();
      });
    }
  }

  // ================== DELETE ==================
  deleteReservation(id: string): void {
    if (!confirm('Supprimer cette réservation ?')) return;

    this.reservationsService.delete(id).subscribe(() => {
      this.loadReservations();
    });
  }
}

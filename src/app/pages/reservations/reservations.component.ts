import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ReservationsService, Client } from '../../services/reservations.service';
import { Reservation, CreateReservation } from '../../models/reservation.model';
import { Room } from '../../models/room.model';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './reservations.component.html',
  styleUrls: ['./reservations.component.scss']
})
export class ReservationsComponent implements OnInit {

  reservations: Reservation[] = [];
  clients: Client[] = [];
  rooms: Room[] = [];

  search = '';
  statusFilter = '';

  form: CreateReservation = {
    clientId: '',
    preferredRoomId: '',
    startDate: '',
    nights: 1,
    price: 0,
    status: 'Booked'
  };

  constructor(private reservationService: ReservationsService) {}

  ngOnInit(): void {
    this.loadAll();
  }

loadAll() {
  this.reservationService
    .getReservations(1, 100, this.search, this.statusFilter)
    .subscribe(res => this.reservations = res.data);

  this.reservationService.getClients()
    .subscribe(c => this.clients = c);

  this.reservationService.getRooms()
    .subscribe(r => this.rooms = r);
}

  getClientName(id: string): string {
    return this.clients.find(c => c.id === id)?.fullName || '-';
  }

  getRoomNumber(id: string): string {
    return this.rooms.find(r => r.id === id)?.roomNumber  || '-';
  }

 
updatePrice() {
  const room = this.rooms.find(r => r.id === this.form.preferredRoomId);
  if (room) {
    this.form.price = room.price * this.form.nights;
  }
}

  createReservation() {
    if (!this.form.clientId || !this.form.preferredRoomId || !this.form.startDate) {
      return;
    }

    this.reservationService.create(this.form).subscribe(() => {
      this.resetForm();
      this.loadAll();
    });
  }

  deleteReservation(id: string) {
    if (confirm('Voulez-vous vraiment supprimer cette réservation ?')) {
      this.reservationService.delete(id).subscribe(() => this.loadAll());
    }
  }

  resetForm() {
    this.form = {
      clientId: '',
      preferredRoomId: '',
      startDate: '',
      nights: 1,
      price: 0,
      status: 'Booked'
    };
  }
}

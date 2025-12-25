import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs'; // ← ajoute map ici
import { Reservation, CreateReservation } from '../models/reservation.model';
import { Room as RoomModel } from '../models/room.model';

export interface Client {
  id: string;
  fullName: string;
}

export interface Room {
  id: string;
  number: string;
  type?: string;
}

@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private apiUrl = 'http://localhost:5204/api/Reservations';
  private apiBase = 'http://localhost:5204/api';

  constructor(private http: HttpClient) {}

getReservations(
  page: number = 1,
  pageSize: number = 100,
  search: string = '',
  status: string = ''
): Observable<{ data: Reservation[]; totalCount: number }> {
  let params = new HttpParams()
    .set('page', page.toString())
    .set('pageSize', pageSize.toString());
  if (search) params = params.set('search', search);
  if (status) params = params.set('status', status);

  return this.http.get<any>(this.apiUrl, { params }).pipe(
    map(res => ({
      totalCount: res.totalCount,
      data: res.data.map((r: any) => ({
        ...r,
        clientName: r.client, // correspond au backend ReservationListDto.Client
        roomNumber: r.room   // correspond au backend ReservationListDto.Room
      }))
    }))
  );
}

  getById(id: string): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.apiUrl}/${id}`);
  }

  create(reservation: CreateReservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, reservation);
  }

  update(id: string, data: Partial<CreateReservation>): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getClients(): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.apiBase}/Clients`);
  }

  getRooms(): Observable<RoomModel[]> {
    return this.http.get<any[]>(`${this.apiBase}/Rooms`)
      .pipe(
        map(res => res.map(r => ({
          id: r.id,
          roomNumber: r.number, // map number → roomNumber
          type: r.type,
          price: r.price ?? 0,
          status: r.status ?? 'Available'
        })))
      );
  }
}

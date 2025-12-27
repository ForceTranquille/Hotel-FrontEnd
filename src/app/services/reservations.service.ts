import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Reservation, CreateReservation, Client, Room } from '../models/reservation.model';
import { ReservationStatus } from '../models/reservation-status.enum';

@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private apiUrl = 'http://localhost:5204/api/Reservations';
  private apiBase = 'http://localhost:5204/api';

  constructor(private http: HttpClient) {}

 getReservations(
  page: number = 1,
  pageSize: number = 100,
  search: string = '',
  status: ReservationStatus | '' = ''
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
        id: r.id,
        client: r.client,  // {id, fullName}
        room: {
          id: r.room.id,
          number: r.room.number,
          type: r.room.type,
          price: r.room?.price ?? 0,    // fallback à 0
          status: r.room?.status ?? 'Available'
        },
        startDate: r.startDate,
        nights: r.nights ?? 1,           // fallback à 1 nuit
        price: (r.room?.price ?? 0) * (r.nights ?? 1),  // calcul du prix
        status: r.status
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

  getRooms(): Observable<Room[]> {
    return this.http.get<any[]>(`${this.apiBase}/Rooms`).pipe(
      map(res =>
        res.map(r => ({
          id: r.id,
          number: r.number,
          type: r.type,
          price: r.price ?? 0,
          status: r.status ?? 'Available'
        }))
      )
    );
  }
}

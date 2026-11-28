import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Reservation, Client, Room, CreateReservation } from '../models/reservation.model';

@Injectable({ providedIn: 'root' })
export class ReservationsService {
  private apiUrl = `${environment.apiUrl}/Reservations`;
  private apiBase = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  // GET avec pagination et filtres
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
          id: r.id,
          client: { id: '', fullName: r.client }, // ton API renvoie juste le nom
          room: { id: '', number: r.room, type: '', price: r.price ?? 0 },
          startDate: r.startDate,
          endDate: r.endDate,
          nights: r.nights,
          status: r.status,
          price: r.price
        } as Reservation))
      }))
    );
  }

  getReservationById(id: string): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.apiUrl}/${id}`);
  }

  create(reservation: CreateReservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.apiUrl, reservation);
  }

  update(id: string, reservation: Partial<CreateReservation>): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, reservation);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getClients(): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.apiBase}/Clients`);
  }

  getRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.apiBase}/Rooms`);
  }
}

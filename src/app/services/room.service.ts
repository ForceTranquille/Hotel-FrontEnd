import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room, CreateRoom } from '../models/room.model';

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private apiUrl = 'http://localhost:3000/rooms'; // adapte à ton API

  constructor(private http: HttpClient) {}

  getRooms(): Observable<{ data: Room[] }> {
    return this.http.get<{ data: Room[] }>(this.apiUrl);
  }

  create(room: CreateRoom): Observable<Room> {
    return this.http.post<Room>(this.apiUrl, room);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

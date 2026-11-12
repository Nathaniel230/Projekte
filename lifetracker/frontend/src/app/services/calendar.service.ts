import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { BehaviorSubject, Observable, tap } from 'rxjs';

const API = `${API_URL}/calendar`;

export interface CalendarEvent {
  id: number;
  title: string;
  description: string;
  event_date: string;
  event_time: string;
  color: string;
}

@Injectable({ providedIn: 'root' })
export class CalendarService {
  private eventsSubject = new BehaviorSubject<CalendarEvent[]>([]);

  constructor(private http: HttpClient) {}

  get events() { return this.eventsSubject.value; }

  loadMonth(month: string): Observable<CalendarEvent[]> {
    return this.http.get<CalendarEvent[]>(`${API}/events.php?month=${month}`).pipe(
      tap(e => this.eventsSubject.next(e))
    );
  }

  addEvent(event: Omit<CalendarEvent, 'id'>): Observable<any> {
    return this.http.post<any>(`${API}/events.php`, event);
  }

  deleteEvent(id: number): Observable<any> {
    return this.http.delete(`${API}/events.php?id=${id}`).pipe(
      tap(() => this.eventsSubject.next(this.events.filter(e => e.id !== id)))
    );
  }

  getEventsForDate(date: string): CalendarEvent[] {
    return this.events.filter(e => e.event_date === date);
  }
}

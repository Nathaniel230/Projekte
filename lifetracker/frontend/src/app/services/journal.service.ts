import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { BehaviorSubject, Observable, tap } from 'rxjs';

const API = `${API_URL}/journal`;

export interface JournalEntry {
  id: number;
  content: string;
  mood: string;
  entry_date: string;
}

@Injectable({ providedIn: 'root' })
export class JournalService {
  private entriesSubject = new BehaviorSubject<JournalEntry[]>([]);
  streak = 0;

  constructor(private http: HttpClient) {}

  get entries() { return this.entriesSubject.value; }

  loadEntries(): Observable<any> {
    return this.http.get<{ entries: JournalEntry[]; streak: number }>(`${API}/entries.php`).pipe(
      tap(res => {
        this.entriesSubject.next(res.entries);
        this.streak = res.streak;
      })
    );
  }

  saveEntry(content: string, mood: string, date: string): Observable<any> {
    return this.http.post<any>(`${API}/entries.php`, { content, mood, entry_date: date });
  }

  deleteEntry(id: number): Observable<any> {
    return this.http.delete(`${API}/entries.php?id=${id}`).pipe(
      tap(() => this.entriesSubject.next(this.entries.filter(e => e.id !== id)))
    );
  }

  getEntryForDate(date: string): JournalEntry | undefined {
    return this.entries.find(e => e.entry_date === date);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { TravelMarker } from '../models/travel.model';

const API = `${API_URL}/travel`;

@Injectable({
  providedIn: 'root'
})
export class TravelService {
  private markersSubject = new BehaviorSubject<TravelMarker[]>([]);
  markers$ = this.markersSubject.asObservable();

  constructor(private http: HttpClient) {}

  get markers(): TravelMarker[] {
    return this.markersSubject.value;
  }

  loadMarkers(): Observable<TravelMarker[]> {
    return this.http.get<any[]>(`${API}/markers.php`).pipe(
      tap(raw => {
        const markers: TravelMarker[] = raw.map((m: any) => ({
          id: m.id,
          name: m.name,
          country: m.country,
          countryFlag: m['country_flag'],
          lat: m.lat,
          lng: m.lng,
          date: m['visit_date'],
          notes: m.notes,
          type: m.type,
        }));
        this.markersSubject.next(markers);
      })
    );
  }

  addMarker(marker: Omit<TravelMarker, 'id'>): Observable<any> {
    const body = {
      name: marker.name,
      country: marker.country,
      country_flag: marker.countryFlag,
      lat: marker.lat,
      lng: marker.lng,
      date: marker.date,
      notes: marker.notes,
      type: marker.type,
    };
    return this.http.post<any>(`${API}/markers.php`, body).pipe(
      tap(res => {
        const newMarker: TravelMarker = {
          id: res.id,
          name: res.name,
          country: res.country,
          countryFlag: res['country_flag'],
          lat: res.lat,
          lng: res.lng,
          date: res['visit_date'],
          notes: res.notes,
          type: res.type,
        };
        this.markersSubject.next([...this.markers, newMarker]);
      })
    );
  }

  deleteMarker(id: number): Observable<any> {
    return this.http.delete(`${API}/markers.php?id=${id}`).pipe(
      tap(() => this.markersSubject.next(this.markers.filter(m => m.id !== id)))
    );
  }

  getCountries(): { flag: string; name: string; cities: number; date: string }[] {
    const map = new Map<string, { flag: string; name: string; cities: number; date: string }>();
    for (const m of this.markers) {
      const existing = map.get(m.country);
      if (existing) {
        existing.cities++;
      } else {
        map.set(m.country, { flag: m.countryFlag, name: m.country, cities: 1, date: m.date });
      }
    }
    return Array.from(map.values());
  }

  getCitiesByCountry(country: string): TravelMarker[] {
    return this.markers.filter(m => m.country === country);
  }

  getCountryCount(): number {
    return new Set(this.markers.map(m => m.country)).size;
  }

  getCityCount(): number {
    return this.markers.length;
  }

  getWorldPercentage(): string {
    return ((this.getCountryCount() / 195) * 100).toFixed(1);
  }
}

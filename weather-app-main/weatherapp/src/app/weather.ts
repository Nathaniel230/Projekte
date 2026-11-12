import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Das PHP-Backend (XAMPP) holt die Daten von Open-Meteo und speichert sie in MySQL
const API_URL = 'http://localhost/wetterapp-api';

export interface WeatherData {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    precipitation: number;
    weather_code: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
  };
}

export interface Place {
  name: string;
  country: string;
  admin1?: string; // Region, z.B. "Zurich"
  latitude: number;
  longitude: number;
}

export interface Units {
  celsius: boolean;
  kmh: boolean;
  mm: boolean;
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private http = inject(HttpClient);

  getWeather(lat: number, lon: number, city: string, units: Units): Observable<WeatherData> {
    const params = {
      lat,
      lon,
      city,
      temperature_unit: units.celsius ? 'celsius' : 'fahrenheit',
      wind_speed_unit: units.kmh ? 'kmh' : 'mph',
      precipitation_unit: units.mm ? 'mm' : 'inch',
    };
    return this.http.get<WeatherData>(`${API_URL}/weather.php`, { params });
  }

  getSuggestions(city: string): Observable<{ results?: Place[] }> {
    return this.http.get<{ results?: Place[] }>(`${API_URL}/suggestions.php`, {
      params: { name: city, count: 5 },
    });
  }
}

import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InfoCard } from './info-card/info-card';
import { DailyforecastCard } from './dailyforecast-card/dailyforecast-card';
import { HourlyforecastCard } from './hourlyforecast-card/hourlyforecast-card';
import { Place, Units, WeatherData, WeatherService } from './weather';

interface Favorite {
  name: string;
  lat: number;
  lon: number;
}

const FAVORITES_KEY = 'weather-favorites';

// localStorage kann fehlen oder blockiert sein (z.B. privater Modus) -> dann ohne Favoriten
function loadFavorites(): Favorite[] {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function saveFavorites(favorites: Favorite[]) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // Speichern nicht möglich -> Favoriten gelten nur bis zum Neuladen
  }
}

// Die App läuft "zoneless": Angular aktualisiert die Anzeige, sobald sich ein Signal ändert.
@Component({
  selector: 'app-root',
  imports: [InfoCard, DailyforecastCard, HourlyforecastCard, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private weatherService = inject(WeatherService);

  // ---------- Zustand (Signals) ----------

  weatherData = signal<WeatherData | null>(null);
  isLoading = signal(false);
  hasError = signal(false);
  noResults = signal(false);

  // Startort: Berlin
  cityName = signal('Berlin, Germany');
  private lat = 52.52;
  private lon = 13.41;

  searchCity = signal('');
  suggestions = signal<Place[]>([]);
  showSuggestions = signal(false);
  private searchTimeout?: ReturnType<typeof setTimeout>;

  // Lieblingsorte, im Browser gespeichert (localStorage)
  favorites = signal<Favorite[]>(loadFavorites());
  isFavorite = computed(() => this.favorites().some((f) => f.name === this.cityName()));

  units = signal<Units>({ celsius: true, kmh: true, mm: true });
  showUnitsDropdown = signal(false);
  selectedDayIndex = signal(0);

  ngOnInit() {
    this.fetchWeather(this.lat, this.lon);
  }

  // ---------- Abgeleitete Werte (computed) ----------

  tempUnit = computed(() => (this.units().celsius ? '°C' : '°F'));
  windUnit = computed(() => (this.units().kmh ? 'km/h' : 'mph'));
  precipUnit = computed(() => (this.units().mm ? 'mm' : 'in'));

  todayDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  current = computed(() => {
    const c = this.weatherData()?.current;
    return {
      temp: this.format(c?.temperature_2m, this.tempUnit()),
      feelsLike: this.format(c?.apparent_temperature, this.tempUnit()),
      humidity: this.format(c?.relative_humidity_2m, '%'),
      wind: this.format(c?.wind_speed_10m, ' ' + this.windUnit()),
      precipitation: c ? `${c.precipitation} ${this.precipUnit()}` : '--',
      icon: this.getWeatherIcon(c?.weather_code ?? 0),
    };
  });

  dailyForecasts = computed(() => {
    const daily = this.weatherData()?.daily;
    if (!daily) return [];
    return daily.time.map((time, i) => ({
      day: this.getDayName(time),
      high: this.format(daily.temperature_2m_max[i], this.tempUnit()),
      low: this.format(daily.temperature_2m_min[i], this.tempUnit()),
      icon: this.getWeatherIcon(daily.weather_code[i]),
    }));
  });

  // 24 Stunden des gewählten Tages (heute erst ab der aktuellen Stunde)
  hourlyForecasts = computed(() => {
    const hourly = this.weatherData()?.hourly;
    if (!hourly) return [];
    const dayIndex = Number(this.selectedDayIndex());
    const startIndex = dayIndex * 24 + (dayIndex === 0 ? new Date().getHours() : 0);
    const count = Math.max(0, Math.min(24, hourly.time.length - startIndex));
    return Array.from({ length: count }, (_, i) => ({
      time: this.formatHour(hourly.time[startIndex + i]),
      temp: this.format(hourly.temperature_2m[startIndex + i], this.tempUnit()),
      icon: this.getWeatherIcon(hourly.weather_code[startIndex + i]),
    }));
  });

  // ---------- Einheiten ----------

  toggleUnitsDropdown() {
    this.showUnitsDropdown.update((open) => !open);
  }

  setUnit(unit: keyof Units, value: boolean) {
    this.units.update((units) => ({ ...units, [unit]: value }));
    this.fetchWeather(this.lat, this.lon);
  }

  // Klick irgendwo auf der Seite schliesst Dropdown und Vorschläge
  @HostListener('document:click')
  onDocumentClick() {
    this.showUnitsDropdown.set(false);
    this.showSuggestions.set(false);
  }

  // ---------- Suche ----------

  // Vorschläge erst 300ms nach dem letzten Tastendruck laden (Debounce)
  onSearchInput(text: string) {
    this.searchCity.set(text);
    this.noResults.set(false);
    clearTimeout(this.searchTimeout);

    if (text.length < 2) {
      this.showSuggestions.set(false);
      return;
    }
    this.searchTimeout = setTimeout(() => {
      this.weatherService.getSuggestions(text).subscribe({
        next: (result) => {
          this.suggestions.set(result.results ?? []);
          this.showSuggestions.set(this.suggestions().length > 0);
        },
        error: () => this.showSuggestions.set(false),
      });
    }, 300);
  }

  selectSuggestion(place: Place) {
    this.searchCity.set(place.name);
    this.showSuggestions.set(false);
    this.showPlace(place);
  }

  // Enter oder Search-Button: ersten Treffer nehmen
  onSearch() {
    if (!this.searchCity().trim()) return;
    this.weatherService.getSuggestions(this.searchCity()).subscribe({
      next: (result) => {
        const place = result.results?.[0];
        this.showSuggestions.set(false);
        this.noResults.set(!place);
        if (place) this.showPlace(place);
      },
      error: () => this.hasError.set(true),
    });
  }

  retry() {
    this.fetchWeather(this.lat, this.lon);
  }

  // ---------- Favoriten ----------

  toggleFavorite() {
    const name = this.cityName();
    if (this.isFavorite()) {
      this.favorites.update((list) => list.filter((f) => f.name !== name));
    } else {
      this.favorites.update((list) => [...list, { name, lat: this.lat, lon: this.lon }]);
    }
    saveFavorites(this.favorites());
  }

  openFavorite(favorite: Favorite) {
    this.cityName.set(favorite.name);
    this.selectedDayIndex.set(0);
    this.fetchWeather(favorite.lat, favorite.lon);
  }

  // ---------- Daten laden ----------

  private showPlace(place: Place) {
    this.cityName.set(`${place.name}, ${place.country}`);
    this.selectedDayIndex.set(0);
    this.fetchWeather(place.latitude, place.longitude);
  }

  private fetchWeather(lat: number, lon: number) {
    this.lat = lat;
    this.lon = lon;
    this.isLoading.set(true);
    this.hasError.set(false);

    this.weatherService.getWeather(lat, lon, this.cityName(), this.units()).subscribe({
      next: (data) => {
        this.weatherData.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        // z.B. XAMPP läuft nicht -> Fehlermeldung statt endlosem Laden
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  // ---------- Hilfsfunktionen ----------

  private format(value: number | undefined, unit: string): string {
    return value === undefined ? '--' : Math.round(value) + unit;
  }

  // Wettercodes von Open-Meteo (WMO Weather interpretation codes)
  private getWeatherIcon(code: number): string {
    if (code === 0) return '/images/icon-sunny.webp';
    if (code <= 2) return '/images/icon-partly-cloudy.webp';
    if (code === 3) return '/images/icon-overcast.webp';
    if (code <= 48) return '/images/icon-fog.webp';
    if (code <= 55) return '/images/icon-drizzle.webp';
    if (code <= 65) return '/images/icon-rain.webp';
    if (code <= 77) return '/images/icon-snow.webp';
    if (code <= 82) return '/images/icon-rain.webp';
    if (code <= 86) return '/images/icon-snow.webp';
    return '/images/icon-storm.webp';
  }

  private getDayName(dateStr: string): string {
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' });
  }

  // "2026-10-29T15:00" -> "3 PM"
  private formatHour(timeStr: string): string {
    const hour = parseInt(timeStr.split('T')[1]);
    const suffix = hour < 12 ? 'AM' : 'PM';
    return `${hour % 12 || 12} ${suffix}`;
  }
}

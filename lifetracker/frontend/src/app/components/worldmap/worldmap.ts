import { Component, AfterViewInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { TravelService } from '../../services/travel.service';
import { TravelMarker } from '../../models/travel.model';

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-worldmap',
  imports: [CommonModule, FormsModule],
  templateUrl: './worldmap.html',
  styleUrl: './worldmap.scss',
})
export class Worldmap implements AfterViewInit, OnDestroy {
  private map!: L.Map;
  private markerLayer = L.layerGroup();
  private tempMarker: L.Marker | null = null;

  showAddForm = false;
  selectedMarker: TravelMarker | null = null;
  geocoding = false;
  expandedCountry: string | null = null;

  newMarker = {
    name: '',
    country: '',
    countryFlag: '🏳️',
    lat: 0,
    lng: 0,
    date: '',
    notes: '',
    type: 'city' as const,
  };

  constructor(public svc: TravelService) {}

  ngAfterViewInit(): void {
    this.initMap();
    this.svc.loadMarkers().subscribe(() => {
      this.renderMarkers();
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [48.5, 11],
      zoom: 5,
      zoomControl: false,
    });

    L.control.zoom({ position: 'topright' }).addTo(this.map);

    // Kartenbilder von Esri (dunkles Design, ohne API-Key).
    // Vorher CARTO: Dort braucht man seit 2026 einen API-Key, sonst steht "API KEY REQUIRED" auf der Karte.
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles © Esri, HERE, Garmin, © OpenStreetMap',
      maxZoom: 16,
      noWrap: true,
    }).addTo(this.map);

    this.map.setMaxBounds([[-90, -180], [90, 180]]);
    this.map.setMinZoom(2);

    this.markerLayer.addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.selectedMarker = null;
      this.showAddForm = true;
      this.geocoding = true;
      this.newMarker = { name: '', country: '', countryFlag: '🏳️', lat: 0, lng: 0, date: '', notes: '', type: 'city' };

      this.placeTempMarker(e.latlng);
      this.reverseGeocode(e.latlng.lat, e.latlng.lng);
    });
  }

  private placeTempMarker(latlng: L.LatLng): void {
    if (this.tempMarker) {
      this.tempMarker.setLatLng(latlng);
    } else {
      const icon = L.divIcon({
        className: 'custom-marker temp',
        html: '<div class="marker-dot temp"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      this.tempMarker = L.marker(latlng, { icon }).addTo(this.map);
    }
  }

  private reverseGeocode(lat: number, lng: number): void {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=de&zoom=10`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        const addr = data.address || {};
        const city = addr.city || addr.town || addr.village || addr.municipality || addr.hamlet || '';
        const country = addr.country || '';
        const code = (addr.country_code || '').toUpperCase();

        const snapLat = parseFloat(data.lat) || lat;
        const snapLng = parseFloat(data.lon) || lng;

        this.newMarker = {
          name: city,
          country,
          countryFlag: this.countryCodeToFlag(code),
          lat: Math.round(snapLat * 10000) / 10000,
          lng: Math.round(snapLng * 10000) / 10000,
          date: '',
          notes: '',
          type: 'city',
        };

        if (this.tempMarker) {
          this.tempMarker.setLatLng([snapLat, snapLng]);
        }

        this.geocoding = false;
      })
      .catch(() => {
        this.newMarker.lat = Math.round(lat * 10000) / 10000;
        this.newMarker.lng = Math.round(lng * 10000) / 10000;
        this.geocoding = false;
      });
  }

  private countryCodeToFlag(code: string): string {
    if (!code || code.length !== 2) return '🏳️';
    const base = 0x1F1E6;
    const a = 'A'.charCodeAt(0);
    return String.fromCodePoint(code.charCodeAt(0) - a + base, code.charCodeAt(1) - a + base);
  }

  private renderMarkers(): void {
    this.markerLayer.clearLayers();

    const icon = L.divIcon({
      className: 'custom-marker',
      html: '<div class="marker-dot"></div>',
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    for (const m of this.svc.markers) {
      const marker = L.marker([m.lat, m.lng], { icon }).addTo(this.markerLayer);
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        this.selectedMarker = m;
        this.showAddForm = false;
        this.removeTempMarker();
      });
    }
  }

  private removeTempMarker(): void {
    if (this.tempMarker) {
      this.map.removeLayer(this.tempMarker);
      this.tempMarker = null;
    }
  }

  closePanel(): void {
    this.showAddForm = false;
    this.selectedMarker = null;
    this.removeTempMarker();
  }

  saveMarker(): void {
    if (!this.newMarker.name.trim() || !this.newMarker.country.trim() || (this.newMarker.lat === 0 && this.newMarker.lng === 0)) return;
    this.svc.addMarker(this.newMarker).subscribe(() => {
      this.showAddForm = false;
      this.removeTempMarker();
      this.renderMarkers();
    });
  }

  deleteMarker(id: number): void {
    this.svc.deleteMarker(id).subscribe(() => {
      this.selectedMarker = null;
      this.renderMarkers();
    });
  }

  toggleCountry(country: string): void {
    this.expandedCountry = this.expandedCountry === country ? null : country;
  }

  flyTo(lat: number, lng: number): void {
    this.map.flyTo([lat, lng], 10, { duration: 1.5 });
  }
}

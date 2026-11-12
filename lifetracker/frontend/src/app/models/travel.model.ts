export interface TravelMarker {
  id: number;
  name: string;
  country: string;
  countryFlag: string;
  lat: number;
  lng: number;
  date: string;
  notes: string;
  type: 'city' | 'landmark' | 'nature';
}

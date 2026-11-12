import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('loads the weather for Berlin on start', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const req = httpMock.expectOne((r) => r.url.endsWith('/weather.php'));
    expect(req.request.params.get('lat')).toBe('52.52');
    req.flush({
      current: { temperature_2m: 21.4, apparent_temperature: 20, relative_humidity_2m: 50, wind_speed_10m: 10, precipitation: 0, weather_code: 0 },
      daily: { time: [], temperature_2m_max: [], temperature_2m_min: [], weather_code: [] },
      hourly: { time: [], temperature_2m: [], weather_code: [] },
    });
    fixture.detectChanges();

    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('.bigscreen-temp')?.textContent).toContain('21°C');
  });

  it('shows an error message when the server is not reachable', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock.expectOne((r) => r.url.endsWith('/weather.php')).error(new ProgressEvent('error'));
    fixture.detectChanges();

    const html = fixture.nativeElement as HTMLElement;
    expect(html.querySelector('.error-state')?.textContent).toContain('Something went wrong');
  });

  it('saves the current place as favorite', () => {
    localStorage.clear();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    httpMock.expectOne((r) => r.url.endsWith('/weather.php')).error(new ProgressEvent('error'));

    const app = fixture.componentInstance;
    app.toggleFavorite();
    expect(app.isFavorite()).toBe(true);
    expect(JSON.parse(localStorage.getItem('weather-favorites')!)[0].name).toBe('Berlin, Germany');

    app.toggleFavorite();
    expect(app.favorites().length).toBe(0);
  });
});

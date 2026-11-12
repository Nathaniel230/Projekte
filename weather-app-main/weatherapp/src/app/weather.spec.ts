import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { WeatherService } from './weather';

describe('WeatherService', () => {
  let service: WeatherService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WeatherService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('sends the selected units to the backend', () => {
    service.getWeather(47.37, 8.54, 'Zurich', { celsius: false, kmh: false, mm: true }).subscribe();

    const req = httpMock.expectOne((r) => r.url.endsWith('/weather.php'));
    expect(req.request.params.get('temperature_unit')).toBe('fahrenheit');
    expect(req.request.params.get('wind_speed_unit')).toBe('mph');
    expect(req.request.params.get('precipitation_unit')).toBe('mm');
  });
});

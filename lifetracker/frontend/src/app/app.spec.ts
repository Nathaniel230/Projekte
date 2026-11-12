import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { App } from './app';
import { authGuard } from './guards/auth.guard';
import { AuthService } from './services/auth.service';

describe('App', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('shows no sidebar when nobody is logged in', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    // Backend sagt: keine Session
    httpMock.expectOne((r) => r.url.endsWith('/auth/me.php')).flush({ error: 'Nicht eingeloggt' }, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.sidebar')).toBeNull();
  });

  it('shows the sidebar with username and level after the session check', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    httpMock.expectOne((r) => r.url.endsWith('/auth/me.php')).flush({ user: { id: 1, username: 'Nathaniel', email: 'n@test.ch', level: 7, xp: 7 } });
    fixture.detectChanges();

    const sidebar = fixture.nativeElement.querySelector('.sidebar') as HTMLElement;
    expect(sidebar.textContent).toContain('Nathaniel');
    expect(sidebar.textContent).toContain('Level 7');
  });
});

describe('authGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('redirects to /login when not logged in', () => {
    const result = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    expect(result instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('lets logged-in users through', () => {
    const auth = TestBed.inject(AuthService);
    auth.login('n@test.ch', 'pw').subscribe();
    TestBed.inject(HttpTestingController)
      .expectOne((r) => r.url.endsWith('/auth/login.php'))
      .flush({ user: { id: 1, username: 'Nathaniel', email: 'n@test.ch', level: 1, xp: 0 } });

    expect(TestBed.runInInjectionContext(() => authGuard({} as never, {} as never))).toBe(true);
  });
});

import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './services/auth.service';

@Component({
  // Angular 22 nutzt standardmässig OnPush. Eager + zone.js: Die Anzeige aktualisiert sich
  // automatisch, sobald z.B. eine HTTP-Antwort ankommt.
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  auth = inject(AuthService);
  private router = inject(Router);

  title = 'LifeTracker';

  navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { path: '/worldmap', label: 'Weltkarte', icon: '🌍' },
    { path: '/fitness', label: 'Fitness', icon: '💪' },
    { path: '/flashcards', label: 'Lernkarten', icon: '🧠' },
    { path: '/skilltree', label: 'Skill-Tree', icon: '⚔️' },
    { path: '/finance', label: 'Finanzen', icon: '💸' },
    { path: '/journal', label: 'Tagebuch', icon: '📝' },
    { path: '/calendar', label: 'Kalender', icon: '📅' },
  ];

  ngOnInit(): void {
    // Noch eingeloggt (Session-Cookie)? Dann direkt zum Dashboard
    this.auth.checkSession().subscribe((loggedIn) => {
      if (loggedIn) this.router.navigate(['/dashboard']);
    });

    // Nach jedem Seitenwechsel das Level neu laden (es hängt von allen Bereichen ab)
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      if (this.auth.isLoggedIn) this.auth.refreshLevel();
    });
  }

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }
}

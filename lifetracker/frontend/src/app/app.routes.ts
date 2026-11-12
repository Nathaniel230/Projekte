import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { authGuard } from './guards/auth.guard';

// Lazy Loading: Jede Seite wird erst geladen, wenn man sie öffnet.
// So bleibt der Start schnell (z.B. die Karten-Bibliothek Leaflet nur für die Weltkarte).
// authGuard: nur eingeloggte Benutzer kommen auf diese Seiten, sonst zurück zum Login.
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./components/dashboard/dashboard').then((m) => m.Dashboard) },
      { path: 'worldmap', loadComponent: () => import('./components/worldmap/worldmap').then((m) => m.Worldmap) },
      { path: 'fitness', loadComponent: () => import('./components/fitness/fitness').then((m) => m.Fitness) },
      { path: 'flashcards', loadComponent: () => import('./components/flashcards/flashcards').then((m) => m.Flashcards) },
      { path: 'skilltree', loadComponent: () => import('./components/skilltree/skilltree').then((m) => m.Skilltree) },
      { path: 'finance', loadComponent: () => import('./components/finance/finance').then((m) => m.Finance) },
      { path: 'journal', loadComponent: () => import('./components/journal/journal').then((m) => m.Journal) },
      { path: 'calendar', loadComponent: () => import('./components/calendar/calendar').then((m) => m.Calendar) },
    ],
  },
  { path: '**', redirectTo: 'login' },
];

# LifeTracker

Persönliches Dashboard für das ganze Leben, mit Gamification: Jede Aktivität gibt XP, das Level steigt.

| Bereich | Funktion |
|---------|----------|
| 🏠 Dashboard | Überblick über alle Bereiche |
| 🌍 Weltkarte | Besuchte Orte auf einer Karte (Leaflet), Länder-Statistik |
| 💪 Fitness | Workouts, Wochenplan, persönliche Rekorde |
| 🧠 Lernkarten | Decks und Karten mit Spaced Repetition |
| ⚔️ Skill-Tree | 300 Skills in 6 Kategorien zum Abhaken |
| 💸 Finanzen | Einnahmen, Ausgaben nach Kategorie, Sparziele |
| 📝 Tagebuch | Einträge mit Stimmung und Streak |
| 📅 Kalender | Termine pro Tag |

## Technik

```
Angular 22 (frontend/)  ──HTTP + Session-Cookie──►  PHP-API (api/)  ──PDO──►  MySQL
   localhost:4200                                   localhost:8000            (XAMPP)
```

- **Frontend:** Angular 22, Standalone Components, Router mit **Lazy Loading** und **Auth-Guard**, ein Service pro Bereich
- **Backend:** PHP 8 ohne Framework, ein Endpunkt pro Datei (`GET` / `POST` / `PUT` / `DELETE`)
- **Login:** Passwörter mit `password_hash` (bcrypt), Session-Cookie, jede Abfrage nur mit `user_id` des eingeloggten Benutzers
- **Sicherheit:** überall Prepared Statements (kein SQL-Injection), CORS nur für `localhost:4200`

## Starten

1. **MySQL** im XAMPP Control Panel starten. Falls es nicht startet, blockiert der Windows-Dienst
   `MySQL80` den Port 3306: in PowerShell als Administrator `Stop-Service MySQL80`.
2. **Datenbank** einmalig anlegen: `api/database.sql` in phpMyAdmin importieren
   (oder `C:\xampp\mysql\bin\mysql.exe -u root < api/database.sql`).
3. Zwei Terminals im Ordner `frontend/`:

```bash
npm install
npm run api      # PHP-Backend auf http://localhost:8000
npm start        # Angular auf http://localhost:4200
npm test         # Tests
```

Danach auf http://localhost:4200 registrieren und loslegen.

## Aufbau

```
lifetracker/
├── api/
│   ├── config/
│   │   ├── auth.php       # CORS + Datenbank + Login-Prüfung, von allen geschützten Endpunkten eingebunden
│   │   ├── cors.php
│   │   └── database.php
│   ├── api/<bereich>/*.php  # z.B. finance/transactions.php
│   └── database.sql       # alle 15 Tabellen + Skill-Stammdaten
└── frontend/src/app/
    ├── api.config.ts      # Backend-Adresse + Interceptor (Session-Cookie bei jeder Anfrage)
    ├── app.routes.ts      # Routen mit Lazy Loading und authGuard
    ├── guards/            # authGuard: nur eingeloggte Benutzer
    ├── services/          # ein Service pro Bereich (HTTP-Aufrufe + Daten)
    └── components/        # eine Komponente pro Seite
```

## Überarbeitung (Oktober 2026)

- **68 manuelle `detectChanges()`-Aufrufe entfernt.** Ursache: Die App lief „zoneless“, und seit Angular 22
  ist `OnPush` Standard. Die Anzeige aktualisierte sich deshalb nach HTTP-Antworten nicht von selbst.
  Lösung: zone.js wieder eingeschaltet und die Komponenten auf `ChangeDetectionStrategy.Eager` gesetzt.
  Dabei behoben: Login-Fehlermeldungen erschienen nicht, und der Kalender zeigte keine Tage an.
- **Lazy Loading:** Start-Bundle von 657 kB auf 378 kB verkleinert (Leaflet wird nur für die Weltkarte geladen).
- **Weniger Wiederholung:** Backend-Adresse und `withCredentials` an einer Stelle statt in 40 Aufrufen.
  Im PHP-Backend ersetzt `config/auth.php` den gleichen 6–12-zeiligen Kopf in 14 Dateien.
- **`database.sql` vervollständigt:** vorher 4 von 15 Tabellen.
- **Backend läuft direkt aus dem Projektordner** (`npm run api`), statt eine Kopie in `htdocs` zu brauchen.
- **Weltkarte repariert:** Der Kartendienst CARTO verlangt neu einen API-Key ("API KEY REQUIRED" auf der Karte).
  Umgestellt auf Esri Dark Gray Canvas, ohne Key. Die Ortssuche per Klick läuft über Nominatim (OpenStreetMap).
- Beträge in CHF statt €. Die mitgelieferten Standard-Tests repariert und Tests für Login-Anzeige und Auth-Guard ergänzt.

**Nächster Schritt:** Die Komponenten auf **Signals** umstellen (wie in der Weather App). Das ist der modernste
Angular-Weg und braucht weder zone.js noch `Eager`.

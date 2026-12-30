# Weather App (Angular + PHP)

Wetter-App nach der [Frontend Mentor](https://www.frontendmentor.io) Vorlage.
Das Angular-Frontend holt die Daten über ein kleines PHP-Backend (XAMPP), das die
[Open-Meteo API](https://open-meteo.com/) aufruft und die aktuellen Werte in MySQL speichert.

```
Angular (localhost:4200)  ->  PHP (localhost/wetterapp-api)  ->  Open-Meteo API
                                        |
                                      MySQL
```

## Funktionen

- Ort suchen mit Vorschlägen (Debounce 300 ms)
- Aktuelles Wetter, 7-Tage- und Stunden-Vorhersage
- Einheiten umschalten (°C/°F, km/h/mph, mm/in)
- Fehleranzeige mit "Retry", wenn das Backend nicht erreichbar ist

## Aufbau

| Datei | Aufgabe |
|-------|---------|
| `weatherapp/src/app/app.ts` | Hauptkomponente, Zustand mit Signals |
| `weatherapp/src/app/weather.ts` | `WeatherService`: HTTP-Aufrufe ans PHP-Backend + Typen |
| `weatherapp/src/app/*-card/` | Kleine Anzeige-Komponenten (Info, Tag, Stunde) |
| `api/` | PHP-Backend (`weather.php`, `suggestions.php`, `db.php`), läuft unter `C:\xampp\htdocs\wetterapp-api` |

Die Designvorlagen von Frontend Mentor liegen in [`design/`](design) und [`preview.jpg`](preview.jpg), die Schriftarten in [`assets/`](assets).

## PHP-Backend (`api/`)

Das Backend liegt im Ordner [`api/`](api) und läuft über XAMPP (Apache + MySQL).
Details zu Datenbank und Endpunkten: [`api/DOKUMENTATION.md`](api/DOKUMENTATION.md).

1. Ordner `api` nach `C:\xampp\htdocs\wetterapp-api` kopieren.
2. Datenbank anlegen: [`api/database.sql`](api/database.sql) in phpMyAdmin importieren
   (oder `C:\xampp\mysql\bin\mysql.exe -u root < api/database.sql`).

## Starten

1. **XAMPP Control Panel** öffnen, **Apache** und **MySQL** starten.
   Falls MySQL nicht startet: Der Windows-Dienst `MySQL80` blockiert Port 3306.
   In einer PowerShell **als Administrator**: `Stop-Service MySQL80`
2. Frontend starten:

```bash
cd weatherapp
npm install
npm start          # http://localhost:4200
npm test           # Tests (Vitest)
```

Läuft MySQL nicht, wird das Wetter trotzdem angezeigt, es wird nur nicht gespeichert.

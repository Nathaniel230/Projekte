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
| `src/app/app.ts` | Hauptkomponente, Zustand mit Signals |
| `src/app/weather.ts` | `WeatherService`: HTTP-Aufrufe ans PHP-Backend + Typen |
| `src/app/*-card/` | Kleine Anzeige-Komponenten (Info, Tag, Stunde) |
| `C:\xampp\htdocs\wetterapp-api` | PHP-Backend (`weather.php`, `suggestions.php`, `db.php`) |

## Starten

1. **XAMPP Control Panel** öffnen, **Apache** und **MySQL** starten.
   Falls MySQL nicht startet: Der Windows-Dienst `MySQL80` blockiert Port 3306.
   In einer PowerShell **als Administrator**: `Stop-Service MySQL80`
2. Frontend starten:

```bash
npm install
npm start          # http://localhost:4200
npm test           # Tests (Vitest)
```

Läuft MySQL nicht, wird das Wetter trotzdem angezeigt, es wird nur nicht gespeichert.

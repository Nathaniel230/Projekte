# Projekte – Nathaniel

Übersicht meiner Projekte aus der Ausbildung mit Startanleitung.

| Projekt | Technologien | Ordner |
|---------|--------------|--------|
| **LifeTracker** | Angular 22, PHP, MySQL, Leaflet | [lifetracker](lifetracker) |
| **NathAI Chatbot** | Node.js, Express, eigene KI (Naive Bayes), lokales Sprachmodell (Ollama), Vanilla JS | [KI Chatbot](KI%20Chatbot) |
| **VolleyTrack React** | React 19, Vite, React Router, Vitest | [volleytrack react](volleytrack%20react) |
| **VBC Walenstadt** (Modul 295) | Node.js, Express, MongoDB, JWT · Vanilla JS, Parcel | [Frontend Backend Modul Projekt Volleyball](Frontend%20Backend%20Modul%20Projekt%20Volleyball) |
| **CashFlow** (Modul 335) | Flutter, Dart, SQLite, fl_chart | [cashflow Flutter App](cashflow%20Flutter%20App) |
| **Weather App** | Angular 22 (Signals), PHP, MySQL | [weather-app-main](weather-app-main) |
| **Snake Domino** | Vanilla JavaScript, Canvas | [snake-domino](snake-domino) |

---

## MYSQL zum starten bringen

Stop-Service MySQL80


## LifeTracker

Persönliches Dashboard mit 8 Bereichen (Weltkarte, Fitness, Lernkarten, Skill-Tree, Finanzen, Tagebuch, Kalender)
und Gamification. Details in [lifetracker/README.md](lifetracker/README.md).

1. XAMPP: MySQL starten (falls nötig vorher als Admin `Stop-Service MySQL80`), einmalig `api/database.sql` importieren
2. Im Ordner `lifetracker/frontend`:

```bash
npm install
npm run api        # PHP-Backend auf http://localhost:8000
npm start          # http://localhost:4200 (zweites Terminal)
npm test
```

## NathAI Chatbot

Chatbot zum freien Reden: Eigene KI (Naive Bayes, 89 Themen, lernt dazu) beantwortet Fragen zu mir und Informatik, ein lokales Sprachmodell (Ollama) alles andere. Komplett offline.

```bash
cd "KI Chatbot"
npm install
npm start          # http://localhost:4000
npm test
npm run evaluate   # Genauigkeit der KI messen
```

## VolleyTrack React

Ligen, Teams, Tabellen und Resultate aus der API-Sports Volleyball API.

```bash
cd "volleytrack react"
npm install
npm run dev        # http://localhost:3000
npm test
```

Braucht eine `.env` mit `VITE_API_KEY=...` (Vorlage: `.env.example`). Gratis-Plan: 100 Anfragen pro Tag.

## VBC Walenstadt (Backend + Frontend)

Webseite für einen Volleyballclub mit Login (JWT) und Spielerverwaltung pro Team.
Braucht die lokale MongoDB (Windows-Dienst "MongoDB").

```bash
# Terminal 1 – Backend
cd "Frontend Backend Modul Projekt Volleyball/2a-m295-trello-backend-Nathaniel230"
cp config.env.example config.env   # Vorlage kopieren und in config.env umbenennen, Werte bei Bedarf anpassen
npm install
npm run seed       # Demo-Daten, Login: demo@vbc.ch / demo123
npm run dev        # http://localhost:3000

# Terminal 2 – Frontend
cd "Frontend Backend Modul Projekt Volleyball/2a-m295-trello-frontend-Nathaniel230"
npm install
npm start          # http://localhost:1234
```

## CashFlow (Flutter)

Konten, Einnahmen/Ausgaben und Schulden verwalten, Daten lokal in SQLite.

```bash
cd "cashflow Flutter App/3a-335-mobileapp-Nathaniel230/cashflow"
flutter pub get
flutter run                # Android-Emulator
flutter run -d windows     # oder als Windows-App
flutter test
```

## Weather App (Angular + PHP)

1. Backend: Ordner `weather-app-main/api` nach `C:\xampp\htdocs\wetterapp-api` kopieren
2. XAMPP: Apache und MySQL starten (falls nötig vorher als Admin `Stop-Service MySQL80`)
3. Datenbank importieren: `weather-app-main/api/database.sql` in phpMyAdmin importieren
   (oder `C:\xampp\mysql\bin\mysql.exe -u root < weather-app-main/api/database.sql`).
   Optional mit Daten für 25 Schweizer Städte füllen: `C:\xampp\php\php.exe C:\xampp\htdocs\wetterapp-api\prefill.php`
4. Frontend:

```bash
cd weather-app-main/weatherapp
npm install
npm start          # http://localhost:4200
npm test
```

## Snake Domino

Snake im Browser mit Superphasen, Extra-Leben, Hindernissen und Bestenliste.

`snake-domino/index.html` im Browser öffnen, keine Installation nötig.

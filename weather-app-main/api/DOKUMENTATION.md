# Wetterapp API - Dokumentation

## 1. Uebersicht

Das PHP-Backend ist ein Vermittler zwischen dem Angular-Frontend und der Open-Meteo Wetter-API.
Angular ruft nicht mehr direkt die API auf, sondern schickt Anfragen an das PHP-Backend.
PHP holt die Wetterdaten, speichert sie in einer MySQL-Datenbank und gibt sie an Angular zurueck.

```
Angular (Port 4200)  -->  PHP (Port 80)  -->  Open-Meteo API
                            |
                            v
                        MySQL Datenbank
```

---

## 2. Datenbank

**Datenbankname:** `wetterapp`
**Tabelle:** `weather_data`

| Spalte        | Typ            | Beschreibung                          |
|---------------|----------------|---------------------------------------|
| id            | INT (Auto)     | Eindeutige ID                         |
| city_name     | VARCHAR(255)   | Stadtname, z.B. "Zurich, Switzerland" |
| latitude      | DECIMAL(10,6)  | Breitengrad                           |
| longitude     | DECIMAL(10,6)  | Laengengrad                           |
| temperature   | DECIMAL(5,2)   | Aktuelle Temperatur                   |
| feels_like    | DECIMAL(5,2)   | Gefuehlte Temperatur                  |
| humidity      | INT            | Luftfeuchtigkeit in %                 |
| wind_speed    | DECIMAL(5,2)   | Windgeschwindigkeit                   |
| precipitation | DECIMAL(5,2)   | Niederschlag                          |
| weather_code  | INT            | WMO Wettercode (0=sonnig, 3=bewoelkt) |
| fetched_at    | TIMESTAMP      | Zeitpunkt der letzten Aktualisierung  |

`city_name` ist UNIQUE — jede Stadt hat nur eine Zeile. Bei erneutem Aufruf wird die Zeile aktualisiert, nicht dupliziert.

---

## 3. db.php — Datenbankverbindung

Stellt die Verbindung zur MySQL-Datenbank her. Wird von den anderen Dateien mit `require 'db.php'` eingebunden.

- Verbindung ueber PDO (PHP Data Objects)
- Host: localhost (gleicher Rechner)
- Benutzer: root (XAMPP Standard)
- Passwort: leer (XAMPP Standard)
- Fehlerbehandlung: Exceptions (Fehler werden sofort geworfen)

---

## 4. weather.php — Wetterdaten holen und speichern

**Aufruf:** `GET http://localhost/wetterapp-api/weather.php`

**Was passiert:**
1. Empfaengt Parameter von Angular (Stadt, Koordinaten, Einheiten)
2. Ruft die Open-Meteo API auf
3. Speichert die aktuellen Wetterdaten in MySQL (neu anlegen oder aktualisieren)
4. Gibt die API-Antwort als JSON an Angular zurueck

**Parameter:**

| Parameter          | Pflicht | Standard | Beispiel     |
|--------------------|---------|----------|--------------|
| lat                | Ja      | -        | 47.3769      |
| lon                | Ja      | -        | 8.5417       |
| city               | Nein    | Unknown  | Zurich       |
| temperature_unit   | Nein    | celsius  | fahrenheit   |
| wind_speed_unit    | Nein    | kmh      | mph          |
| precipitation_unit | Nein    | mm       | inch         |

**Beispiel:**
```
http://localhost/wetterapp-api/weather.php?lat=47.37&lon=8.54&city=Zurich
```

---

## 5. suggestions.php — Stadtsuche

**Aufruf:** `GET http://localhost/wetterapp-api/suggestions.php`

**Was passiert:**
1. Empfaengt einen Stadtnamen von Angular
2. Leitet ihn an die Open-Meteo Geocoding-API weiter
3. Gibt die Vorschlaege als JSON zurueck

Keine Datenbankverbindung — nur ein Proxy fuer die Suche.

**Parameter:**

| Parameter | Pflicht | Standard | Beispiel |
|-----------|---------|----------|----------|
| name      | Ja      | ""       | Zurich   |
| count     | Nein    | 5        | 10       |

**Beispiel:**
```
http://localhost/wetterapp-api/suggestions.php?name=Zurich&count=5
```

---

## 6. prefill.php — Datenbank vorbefuellen

Einmaliges Skript das Wetterdaten fuer 25 Schweizer Staedte in die Datenbank schreibt.

**Ausfuehrung:**
```
C:\xampp\php\php.exe C:\xampp\htdocs\wetterapp-api\prefill.php
```

**Was passiert:**
1. Geht eine Liste von 25 Schweizer Staedten durch
2. Holt fuer jede Stadt die aktuellen Wetterdaten von Open-Meteo
3. Speichert die Daten in der Datenbank

Kann mehrfach ausgefuehrt werden — bestehende Eintraege werden aktualisiert, nicht dupliziert.

**Enthaltene Staedte:** Zurich, Genf, Basel, Bern, Lausanne, Winterthur, Luzern, St. Gallen, Lugano, Biel, Thun, Aarau, Schaffhausen, Chur, Freiburg, Neuenburg, Zug, Davos, Interlaken, Montreux, Sion, Locarno, Bellinzona, Solothurn, Baden

---

## 7. CORS

Alle PHP-Dateien setzen CORS-Header:

```php
header("Access-Control-Allow-Origin: http://localhost:4200");
```

Das erlaubt dem Angular-Frontend (Port 4200) Anfragen an das PHP-Backend (Port 80) zu senden. Ohne diese Header wuerde der Browser die Anfragen blockieren.

---

## 8. Ablauf

```
Benutzer sucht "Zurich"
        |
Angular ruft auf: suggestions.php?name=Zurich
        |
PHP leitet weiter an Open-Meteo Geocoding API
        |
Benutzer waehlt "Zurich, Switzerland"
        |
Angular ruft auf: weather.php?lat=47.37&lon=8.54&city=Zurich
        |
PHP ruft Open-Meteo Forecast API auf
PHP speichert/aktualisiert Daten in MySQL
PHP gibt JSON an Angular zurueck
        |
Angular zeigt das Wetter an
```

# CashFlow

Flutter-App (Modul 335) zur Verwaltung von Konten, Einnahmen, Ausgaben und Schulden.
Die Daten liegen lokal in einer SQLite-Datenbank auf dem Gerät.

## Funktionen

- **Dashboard**: alle Konten, Gesamtsaldo und Summe der Schulden
- **Konten**: Konto anlegen, Einnahmen/Ausgaben erfassen, Konto löschen
- **Schulden**: "Ich schulde jemandem" / "Mir schuldet jemand", als bezahlt markieren
- **Statistik**: Kuchendiagramm der Saldoverteilung (fl_chart)

## Starten

```bash
flutter pub get
flutter run                 # Android-Emulator oder Handy
flutter run -d windows      # als Windows-App
flutter test
```

Mehr Details zum Aufbau stehen in [DOKUMENTATION.md](DOKUMENTATION.md).

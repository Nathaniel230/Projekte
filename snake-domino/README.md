# Snake Domino

Snake im Browser mit Vanilla JavaScript und Canvas, aus dem Modul „Programmieren“ (Basisversion + 3 Erweiterungen).

## Starten

`index.html` im Browser öffnen, keine Installation nötig.

Steuerung: Pfeiltasten (oder die Knöpfe auf dem Handy), `Esc` = Pause.

## Spielregeln

| Farbe | Bedeutung |
|-------|-----------|
| 🟥 Rot | Futter, 1 Punkt |
| 🟨 Gelb / ⬜ Weiss | Superphase: Futter ist 5 oder 10 Punkte wert (10 Sekunden) |
| 🩷 Pink | Extra-Leben |
| 🟦 Blau | Spezialfutter: Schlange wird langsamer |
| 🟫 mit X | Hindernis, alle 3 Futter kommt eins dazu |

Mit mehreren Leben verliert man bei einem Crash nur ein Leben und 5 Teile der Schlange.
Am Ende trägt man seinen Namen in die **Bestenliste** ein (gespeichert im localStorage).

## Aufbau von `game.js`

1. **Einstellungen und Zustand:** alle Variablen an einem Ort
2. **Bestenliste:** Klasse mit `hinzufuegen()` und `anzeigen()`
3. **Spiellogik:** `schritt()` bewegt die Schlange, `futterEssen()` und `crash()` behandeln die Ereignisse
4. **Zeichnen:** `zeichnen()` malt alles auf das Canvas
5. **Steuerung:** `richtungWaehlen()` für Tastatur und Handy

Die Spielschleife ruft alle 100 ms `schritt()` auf (im langsamen Modus nur jedes zweite Mal).

## Verbesserungen beim Überarbeiten

- **Absturz behoben:** Bei einem Crash mit Extra-Leben und kurzer Schlange wurde die Schlange leer.
- **Klassischer Snake-Bug behoben:** Zwei schnelle Tastendrücke konnten die Schlange rückwärts in sich selbst lenken.
  Die neue Richtung wird jetzt erst beim nächsten Schritt übernommen und mit der letzten echten Bewegung verglichen.
- Pause stoppt jetzt sauber auch den Superphasen-Timer.
- Bestenliste: Top 10 mit Platzierung, Enter zum Speichern, leerer Name wird zu „Anonym“.
- Code in klare Abschnitte gegliedert, doppelte Steuerungslogik zusammengefasst.

Dokumentation und Erklärvideos zu den Erweiterungen liegen in `docs/` und `videos/`.

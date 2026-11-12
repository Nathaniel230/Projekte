# CashFlow - Dokumentation

## 📱 Quick Overview

**CashFlow** - Flutter-App für Finanzenverwaltung mit Kontoverwaltung, Transaktionen, Schuldenverwaltung und Statistiken.

---

## 🏗️ Architektur

### Schichtenaufbau

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (Screens - UI Komponenten)             │
├─────────────────────────────────────────┤
│         Model Layer                     │
│  (Konto)                                │
├─────────────────────────────────────────┤
│         Data Layer                      │
│  (DatabaseService - SQLite)             │
├─────────────────────────────────────────┤
│         Device Layer                    │
│  (SQLite Datenbank auf dem Gerät)       │
└─────────────────────────────────────────┘
```

### Technologie-Stack

| Komponente | Technologie |
|-----------|------------|
| **Framework** | Flutter 3.5.3+ |
| **Sprache** | Dart |
| **Datenspeicherung** | SQLite (sqflite) |
| **Grafiken** | fl_chart |

---

## 📂 Projektstruktur

```
lib/
├── main.dart                      # App-Einstiegspunkt & Navigation
├── database_service.dart          # Datenbanklogik (Singleton)
├── helpers.dart                   # Betrag parsen/formatieren, Eingabe-Dialog
├── models/
│   └── konto.dart                # Konto-Datenmodell
└── screens/
    ├── dashboard_screen.dart     # Dashboard-Übersicht
    ├── konten_screen.dart        # Kontenverwaltung
    ├── konto_detail_screen.dart  # Konto-Details & Transaktionen
    ├── schulden_screen.dart      # Schuldenmanagement
    └── statistik_screen.dart     # Statistische Auswertungen (fl_chart)
```

---

## 🔧 Spannende Code-Teile

### 1. Das Zwei-Saldo-System 🎯

Das Besondere: Jedes Konto hat **zwei Salden**:

```dart
class Konto {
  final double saldo;              // Echter Stand (echtes Geld)
  final double saldoMitSchulden;  // Virtueller Stand (+ Schulden)
}
```

**Warum das cool ist:**
- **Normale Transaktionen** → beeinflussen BEIDE Salden
- **Schulden** → beeinflussen NUR `saldoMitSchulden`
- **Resultat**: Benutzer sieht echte finanzielle Situation UND Gesamtauswirkung

**Beispiel:**
```
Echtes Geld:              500€
Schulden:                -100€
Virtueller Stand:         400€
```

---

### 2. Schulden als spezielle Transaktionen 💡

Clever gelöst: Schulden und normale Transaktionen in **einer Tabelle**, unterschieden durch einen String-Marker:

```dart
Future<int> insertTransaktion(int kontoId, double betrag, String beschreibung) async {
  final id = await db.insert('transaktionen', {
    'kontoId': kontoId,
    'betrag': betrag,
    'beschreibung': beschreibung,   // "Einnahme", "Ausgabe" oder "Schuld"
    'datum': DateTime.now().toIso8601String(),
  });
  await _updateSaldo(kontoId, betrag, isSchuld: beschreibung == schuld);
  return id;
}

// Einnahmen/Ausgaben ändern beide Salden, Schulden nur saldoMitSchulden
Future<void> _updateSaldo(int kontoId, double betrag, {required bool isSchuld}) async {
  if (isSchuld) {
    await db.rawUpdate('UPDATE konten SET saldoMitSchulden = saldoMitSchulden + ? WHERE id = ?', [betrag, kontoId]);
  } else {
    await db.rawUpdate('UPDATE konten SET saldo = saldo + ?, saldoMitSchulden = saldoMitSchulden + ? WHERE id = ?', [betrag, betrag, kontoId]);
  }
}
```

Die `beschreibung == 'Schuld'` Unterscheidung ist der Schlüssel zum Zwei-Saldo-System! Alle Saldo-Änderungen laufen über **eine** Funktion `_updateSaldo`.

---

### 3. Intelligentes Transaktions-Löschen 🔄

Beim Löschen muss korrekt unterschieden werden:

```dart
Future<void> deleteTransaktion(int transaktionId) async {
  final tr = (await db.query('transaktionen', where: 'id = ?', whereArgs: [transaktionId])).first;
  await db.delete('transaktionen', where: 'id = ?', whereArgs: [transaktionId]);

  // Gleiche Funktion wie beim Einfügen, nur mit umgekehrtem Vorzeichen
  await _updateSaldo(tr['kontoId'] as int, -(tr['betrag'] as double),
      isSchuld: tr['beschreibung'] == schuld);
}
```

**Wichtig:** Ohne diese Differenzierung würde die Datenkonsistenz zusammenbrechen!

---

### 4. Singleton DatabaseService 🔐

```dart
class DatabaseService {
  static final DatabaseService _instance = DatabaseService._internal();
  factory DatabaseService() => _instance;
  DatabaseService._internal();

  Database? _db;
  Future<Database> get database async {
    _db ??= await _initDb();   // nur beim ersten Zugriff öffnen
    return _db!;
  }
}
```

**Effekt:** 
- Nur eine Datenbankinstanz für die ganze App ✅
- Lazy Loading - DB wird erst beim ersten Zugriff initialisiert
- Verhindert mehrfache DB-Verbindungen

---

## 🛠️ Design-Patterns

### State Management mit setState
```dart
setState(() {
  _kontenFuture = _fetchKonten();
});
```
Einfach aber effektiv: UI aktualisiert sich nach Datenänderungen.

### FutureBuilder für Async-Operationen
```dart
FutureBuilder<List<Map>>(
  future: _kontenFuture,
  builder: (context, snapshot) { ... }
)
```
Zeigt automatisch Ladeindikator, verhindert UI-Blockierung.

### Factory-Constructor für Serialisierung
```dart
factory Konto.fromMap(Map<String, dynamic> map) { ... }
Map<String, dynamic> toMap() { ... }
```
Vereinfacht Umwandlung zwischen Dart-Objekten und DB-Daten.

---

## 📊 Datenbankschema

```sql
konten:
  id (INTEGER PRIMARY KEY)
  name (TEXT)
  saldo (REAL)
  saldoMitSchulden (REAL)

transaktionen:
  id (INTEGER PRIMARY KEY)
  kontoId (INTEGER) → Foreign Key to konten
  betrag (REAL)
  beschreibung (TEXT)          # "Schuld" oder normale Beschreibung
  datum (TEXT)
```

**Die Besonderheit:** Salden werden **denormalisiert** gespeichert (redundant), was schnelle Abfragen ohne Aggregationen ermöglicht.

---

## 🔄 Kernablauf

### Normale Transaktion hinzufügen
```
Benutzer gibt Betrag ein → insertTransaktion() 
→ Transaktion speichern → BEIDE Salden aktualisieren
```

### Schuld registrieren
```
Benutzer registriert Schuld → insertTransaktion(kontoId, betrag, 'Schuld')
→ Transakt. mit beschreibung="Schuld" speichern → NUR saldoMitSchulden aktualisieren
```

### Navigation (Bottom Tab Bar)
```
4 Screens: Dashboard → Konten → Schulden → Statistik
Verwaltung über _selectedIndex mit setState()
```

---

## 💡 Besonderheiten

✅ **Zwei-Saldo-System** - Zeigt echten Stand UND Schulden-Auswirkung  
✅ **Konsistenz-Management** - Intelligente Unterscheidung beim Löschen  
✅ **Effiziente Queries** - Denormalisierte Salden für schnelle Abfragen  
✅ **Singleton Pattern** - Nur eine DB-Instanz  
✅ **Lazy Loading** - FutureBuilder verhindert UI-Blockierung  

---

## 🚀 Starten

```bash
flutter pub get
flutter run                 # Android-Emulator oder Handy
flutter run -d windows      # als Windows-App (nutzt sqflite_common_ffi)
flutter test                # Tests für Helfer und Datenbanklogik
flutter test integration_test -d windows   # klickt die echte App durch (eigene Test-DB)
```

Hinweis: Im Browser (Chrome/Edge) läuft die App nicht, weil SQLite dort nicht verfügbar ist.

---

**Dokumentiert am:** 19. April 2026 | Flutter 3.35 | Dart 3.9

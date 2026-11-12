import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';

/// Alle Zugriffe auf die lokale SQLite-Datenbank.
///
/// Singleton: `DatabaseService()` gibt immer dieselbe Instanz zurück,
/// damit die Datenbank nur einmal geöffnet wird.
class DatabaseService {
  static final DatabaseService _instance = DatabaseService._internal();
  factory DatabaseService() => _instance;
  DatabaseService._internal();

  /// Beschreibung für Schulden. Schulden ändern nur `saldoMitSchulden`.
  static const String schuld = 'Schuld';

  /// Dateiname der Datenbank. Tests setzen einen anderen Namen,
  /// damit sie die echten Daten nicht überschreiben.
  static String dbName = 'cashflow.db';

  Database? _db;

  Future<Database> get database async {
    _db ??= await _initDb();
    return _db!;
  }

  Future<Database> _initDb() async {
    final path = join(await getDatabasesPath(), dbName);
    return openDatabase(path, version: 2, onCreate: _onCreate, onUpgrade: onUpgrade);
  }

  // Version 2: Spalte "notiz" (z.B. "Lohn", "Migros" oder bei Schulden der Name der Person).
  // Bestehende Datenbanken werden ergänzt, ohne dass Daten verloren gehen.
  static Future<void> onUpgrade(Database db, int oldVersion, int newVersion) async {
    if (oldVersion < 2) {
      await db.execute("ALTER TABLE transaktionen ADD COLUMN notiz TEXT DEFAULT ''");
    }
  }

  Future<void> _onCreate(Database db, int version) async {
    await db.execute('''
      CREATE TABLE konten (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        saldo REAL,
        saldoMitSchulden REAL
      )
    ''');
    await db.execute('''
      CREATE TABLE transaktionen (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kontoId INTEGER,
        betrag REAL,
        beschreibung TEXT,
        notiz TEXT DEFAULT '',
        datum TEXT,
        FOREIGN KEY (kontoId) REFERENCES konten(id)
      )
    ''');
  }

  // ---------- Konten ----------

  Future<int> insertKonto(String name) async {
    final db = await database;
    return db.insert('konten', {'name': name, 'saldo': 0.0, 'saldoMitSchulden': 0.0});
  }

  Future<List<Map<String, dynamic>>> getKonten() async {
    final db = await database;
    return db.query('konten');
  }

  Future<Map<String, dynamic>?> getKonto(int kontoId) async {
    final db = await database;
    final result = await db.query('konten', where: 'id = ?', whereArgs: [kontoId]);
    return result.isEmpty ? null : result.first;
  }

  Future<void> deleteKonto(int kontoId) async {
    final db = await database;
    await db.delete('transaktionen', where: 'kontoId = ?', whereArgs: [kontoId]);
    await db.delete('konten', where: 'id = ?', whereArgs: [kontoId]);
  }

  // ---------- Transaktionen ----------

  /// Speichert eine Einnahme (+), Ausgabe (-) oder Schuld und passt den Kontostand an.
  /// notiz = wofür (z.B. "Lohn") bzw. bei Schulden: mit wem
  Future<int> insertTransaktion(int kontoId, double betrag, String beschreibung,
      {String notiz = ''}) async {
    final db = await database;
    final id = await db.insert('transaktionen', {
      'kontoId': kontoId,
      'betrag': betrag,
      'beschreibung': beschreibung,
      'notiz': notiz,
      'datum': DateTime.now().toIso8601String(),
    });
    await _updateSaldo(kontoId, betrag, isSchuld: beschreibung == schuld);
    return id;
  }

  /// Löscht eine Transaktion (z.B. "Schuld bezahlt") und macht die Saldo-Änderung rückgängig.
  Future<void> deleteTransaktion(int transaktionId) async {
    final db = await database;
    final result = await db.query('transaktionen', where: 'id = ?', whereArgs: [transaktionId]);
    if (result.isEmpty) return;

    final tr = result.first;
    await db.delete('transaktionen', where: 'id = ?', whereArgs: [transaktionId]);
    await _updateSaldo(
      tr['kontoId'] as int,
      -(tr['betrag'] as double),
      isSchuld: tr['beschreibung'] == schuld,
    );
  }

  /// Neueste Transaktion zuerst
  Future<List<Map<String, dynamic>>> getTransaktionenForKonto(int kontoId) async {
    final db = await database;
    return db.query('transaktionen',
        where: 'kontoId = ?', whereArgs: [kontoId], orderBy: 'datum DESC');
  }

  Future<List<Map<String, dynamic>>> getSchulden() async {
    final db = await database;
    return db.query('transaktionen', where: 'beschreibung = ?', whereArgs: [schuld]);
  }

  /// Summe aller Einnahmen und Ausgaben, z.B. {'Einnahme': 1500.0, 'Ausgabe': -320.0}
  Future<Map<String, double>> getSummenProTyp() async {
    final db = await database;
    final rows = await db.rawQuery(
        'SELECT beschreibung, SUM(betrag) AS summe FROM transaktionen GROUP BY beschreibung');
    return {for (final row in rows) row['beschreibung'] as String: (row['summe'] as num).toDouble()};
  }

  // Einnahmen/Ausgaben ändern beide Salden, Schulden nur saldoMitSchulden.
  Future<void> _updateSaldo(int kontoId, double betrag, {required bool isSchuld}) async {
    final db = await database;
    if (isSchuld) {
      await db.rawUpdate(
          'UPDATE konten SET saldoMitSchulden = saldoMitSchulden + ? WHERE id = ?',
          [betrag, kontoId]);
    } else {
      await db.rawUpdate(
          'UPDATE konten SET saldo = saldo + ?, saldoMitSchulden = saldoMitSchulden + ? WHERE id = ?',
          [betrag, betrag, kontoId]);
    }
  }
}

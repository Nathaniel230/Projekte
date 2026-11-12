import 'package:cashflow/database_service.dart';
import 'package:cashflow/helpers.dart';
import 'package:cashflow/models/konto.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:path/path.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

void main() {
  group('Helfer', () {
    test('parseBetrag akzeptiert Punkt und Komma', () {
      expect(parseBetrag('12.50'), 12.5);
      expect(parseBetrag('12,50'), 12.5);
    });

    test('parseBetrag lehnt ungültige Eingaben ab', () {
      expect(parseBetrag('abc'), isNull);
      expect(parseBetrag('0'), isNull);
      expect(parseBetrag('-5'), isNull);
    });

    test('chf formatiert mit zwei Nachkommastellen', () {
      expect(chf(12.5), '12.50 CHF');
    });
  });

  test('Konto.fromMap liest alle Felder', () {
    final konto = Konto.fromMap({'id': 1, 'name': 'Bank', 'saldo': 10.0, 'saldoMitSchulden': 5.0});
    expect(konto.name, 'Bank');
    expect(konto.saldoMitSchulden, 5.0);
  });

  group('DatabaseService', () {
    // Auf dem PC läuft SQLite über FFI (wie bei "flutter run -d windows")
    // Eigene Test-Datenbank, damit die echten Daten der App unberührt bleiben
    const testDb = 'cashflow_test.db';

    setUpAll(() async {
      sqfliteFfiInit();
      databaseFactory = databaseFactoryFfi;
      DatabaseService.dbName = testDb;
      await databaseFactory.deleteDatabase(join(await getDatabasesPath(), testDb));
    });

    test('Alte Datenbank (Version 1) bekommt die Spalte notiz, Daten bleiben erhalten', () async {
      const altDb = 'cashflow_migration_test.db';
      final pfad = join(await getDatabasesPath(), altDb);
      await databaseFactory.deleteDatabase(pfad);

      // Datenbank wie in der alten App-Version anlegen (ohne notiz)
      final alt = await databaseFactory.openDatabase(pfad, options: OpenDatabaseOptions(version: 1));
      await alt.execute('CREATE TABLE konten (id INTEGER PRIMARY KEY, name TEXT, saldo REAL, saldoMitSchulden REAL)');
      await alt.execute('CREATE TABLE transaktionen (id INTEGER PRIMARY KEY, kontoId INTEGER, betrag REAL, beschreibung TEXT, datum TEXT)');
      await alt.insert('transaktionen', {'kontoId': 1, 'betrag': 50.0, 'beschreibung': 'Einnahme', 'datum': '2026-01-01'});
      await alt.close();

      // Neue App-Version öffnet die alte Datenbank -> Migration
      final neu = await databaseFactory.openDatabase(pfad,
          options: OpenDatabaseOptions(version: 2, onUpgrade: DatabaseService.onUpgrade));
      final zeilen = await neu.query('transaktionen');
      expect(zeilen.first['betrag'], 50.0);
      expect(zeilen.first['notiz'], '');
      await neu.close();
      await databaseFactory.deleteDatabase(pfad);
    });

    tearDownAll(() async {
      await (await DatabaseService().database).close();
      await databaseFactory.deleteDatabase(join(await getDatabasesPath(), testDb));
    });

    test('Einnahmen, Ausgaben und Schulden ändern die richtigen Salden', () async {
      final db = DatabaseService();
      final kontoId = await db.insertKonto('Test');

      await db.insertTransaktion(kontoId, 100, 'Einnahme');
      await db.insertTransaktion(kontoId, -30, 'Ausgabe');
      final schuldId = await db.insertTransaktion(kontoId, -20, DatabaseService.schuld);

      var konto = Konto.fromMap((await db.getKonto(kontoId))!);
      expect(konto.saldo, 70); // Schulden zählen nicht zum echten Saldo
      expect(konto.saldoMitSchulden, 50);

      // Schuld bezahlt -> wird gelöscht und Saldo inkl. Schulden korrigiert
      await db.deleteTransaktion(schuldId);
      konto = Konto.fromMap((await db.getKonto(kontoId))!);
      expect(konto.saldo, 70);
      expect(konto.saldoMitSchulden, 70);
    });
  });
}

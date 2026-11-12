import 'package:cashflow/database_service.dart';
import 'package:cashflow/screens/dashboard_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:path/path.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

void main() {
  const testDb = 'cashflow_dashboard_test.db';

  setUpAll(() async {
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
    DatabaseService.dbName = testDb;
    await databaseFactory.deleteDatabase(join(await getDatabasesPath(), testDb));
  });

  tearDownAll(() async {
    await (await DatabaseService().database).close();
    await databaseFactory.deleteDatabase(join(await getDatabasesPath(), testDb));
  });

  testWidgets('Dashboard rechnet Gesamtsaldo inkl. Schulden', (tester) async {
    // Echte Datenbank-Zugriffe laufen ausserhalb der Test-Zeit (runAsync)
    await tester.runAsync(() async {
      final db = DatabaseService();
      final konto = await db.insertKonto('Bank');
      await db.insertTransaktion(konto, 100, 'Einnahme');
      await db.insertTransaktion(konto, -30, 'Ausgabe');
      await db.insertTransaktion(konto, -20, DatabaseService.schuld, notiz: 'Max'); // ich schulde Max
      await db.insertTransaktion(konto, 30, DatabaseService.schuld, notiz: 'Lea'); // Lea schuldet mir
    });

    await tester.pumpWidget(const MaterialApp(home: DashboardScreen()));

    // Warten, bis die Datenbank geantwortet hat und die Ladeanzeige weg ist
    for (var i = 0; i < 30 && find.byType(CircularProgressIndicator).evaluate().isNotEmpty; i++) {
      await tester.runAsync(() => Future.delayed(const Duration(milliseconds: 100)));
      await tester.pump();
    }

    expect(find.text('70.00 CHF'), findsNWidgets(2)); // Konto "Bank" und Gesamtsaldo
    expect(find.text('+10.00 CHF'), findsOneWidget); // Schulden: -20 + 30
    expect(find.text('80.00 CHF'), findsOneWidget); // Gesamtsaldo inkl. Schulden
  });
}

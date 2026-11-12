import 'package:cashflow/database_service.dart';
import 'package:cashflow/main.dart' as app;
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

// Klickt die echte App durch: Konto anlegen, Einnahme/Ausgabe mit Notiz, Schuld mit Person.
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  Future<void> warten(WidgetTester tester) async {
    await tester.pumpAndSettle();
    await tester.pump(const Duration(milliseconds: 500));
    await tester.pumpAndSettle();
  }

  // Betrag und Notiz im Dialog eingeben und bestätigen
  Future<void> betragEingeben(WidgetTester tester, String betrag, String notiz) async {
    await tester.enterText(find.byType(TextField).at(0), betrag);
    await tester.enterText(find.byType(TextField).at(1), notiz);
    await tester.tap(find.text('Hinzufügen'));
    await warten(tester);
  }

  testWidgets('Konto, Einnahme, Ausgabe und Schuld', (tester) async {
    DatabaseService.dbName = 'cashflow_integration_test.db'; // echte Daten nicht anfassen
    app.main();
    await warten(tester);

    // Konto anlegen
    final name = 'Konto ${DateTime.now().millisecondsSinceEpoch}';
    await tester.tap(find.text('Konten'));
    await warten(tester);
    await tester.tap(find.text('Konto hinzufügen'));
    await warten(tester);
    await tester.enterText(find.byType(TextField), name);
    await tester.tap(find.text('Hinzufügen'));
    await warten(tester);
    expect(find.text(name), findsOneWidget);

    // Einnahme 100 (Lohn) und Ausgabe 30 (Einkauf)
    await tester.tap(find.text(name));
    await warten(tester);
    await tester.tap(find.text('Einnahme'));
    await warten(tester);
    await betragEingeben(tester, '100', 'Lohn');
    await tester.tap(find.text('Ausgabe'));
    await warten(tester);
    await betragEingeben(tester, '30', 'Einkauf');

    expect(find.text('70.00 CHF'), findsOneWidget);
    expect(find.text('Lohn'), findsOneWidget);
    expect(find.text('Einkauf'), findsOneWidget);

    // Zurück: Liste zeigt neuen Kontostand
    await tester.pageBack();
    await warten(tester);
    expect(find.text('Kontostand: 70.00 CHF'), findsOneWidget);

    // Schuld mit Person
    await tester.tap(find.text('Schulden'));
    await warten(tester);
    await tester.tap(find.text(name));
    await warten(tester);
    await tester.tap(find.text('Ich schulde jemandem'));
    await warten(tester);
    await betragEingeben(tester, '20', 'Max');
    expect(find.text('Ich schulde Max'), findsOneWidget);
    await tester.tap(find.text('Mir schuldet jemand'));
    await warten(tester);
    await betragEingeben(tester, '30', 'Lea');
    expect(find.text('Lea schuldet mir'), findsOneWidget);

    // Dashboard: 70 + (-20) + 30 = 80 inkl. Schulden
    await tester.tap(find.text('Dashboard'));
    await warten(tester);
    expect(find.text('+10.00 CHF'), findsOneWidget); // Schulden: -20 + 30
    expect(find.text('80.00 CHF'), findsOneWidget); // Gesamtsaldo inkl. Schulden

    // Aufräumen: Testkonto löschen
    await tester.tap(find.text('Konten'));
    await warten(tester);
    await tester.tap(find.text(name));
    await warten(tester);
    await tester.tap(find.byTooltip('Konto löschen'));
    await warten(tester);
    await tester.tap(find.text('Löschen'));
    await warten(tester);
    expect(find.text(name), findsNothing);
  });
}

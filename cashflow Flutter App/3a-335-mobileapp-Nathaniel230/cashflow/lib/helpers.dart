import 'package:flutter/material.dart';

/// Wandelt eine Eingabe wie "12.50" oder "12,50" in eine Zahl um.
/// Gibt null zurück, wenn die Eingabe keine gültige Zahl über 0 ist.
double? parseBetrag(String input) {
  final betrag = double.tryParse(input.trim().replaceAll(',', '.'));
  if (betrag == null || betrag <= 0) return null;
  return betrag;
}

/// Formatiert einen Betrag, z.B. 12.5 -> "12.50 CHF"
String chf(double betrag) => '${betrag.toStringAsFixed(2)} CHF';

/// Formatiert ein Datum aus der Datenbank, z.B. "2026-10-29T14:03:00" -> "29.10.2026"
String datum(String isoDatum) {
  final d = DateTime.parse(isoDatum);
  return '${d.day.toString().padLeft(2, '0')}.${d.month.toString().padLeft(2, '0')}.${d.year}';
}

/// Rot für negative, grün für positive Beträge
Color betragFarbe(double betrag) => betrag < 0 ? Colors.red : Colors.green;

/// Dialog mit einem Textfeld, z.B. für den Kontonamen.
/// Gibt die Eingabe zurück oder null, wenn abgebrochen wurde.
Future<String?> showEingabeDialog(
  BuildContext context, {
  required String titel,
  required String hinweis,
}) {
  final controller = TextEditingController();
  return showDialog<String>(
    context: context,
    builder: (context) => AlertDialog(
      title: Text(titel),
      content: TextField(
        controller: controller,
        autofocus: true,
        decoration: InputDecoration(hintText: hinweis),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Abbrechen'),
        ),
        ElevatedButton(
          onPressed: () => Navigator.of(context).pop(controller.text),
          child: const Text('Hinzufügen'),
        ),
      ],
    ),
  );
}

/// Dialog für einen Betrag mit Notiz (z.B. "Lohn" oder bei Schulden der Name der Person).
/// Gibt (betrag, notiz) zurück oder null, wenn abgebrochen wurde.
Future<({double betrag, String notiz})?> showBetragDialog(
  BuildContext context, {
  required String titel,
  required String notizLabel,
}) {
  final betragController = TextEditingController();
  final notizController = TextEditingController();
  String? fehler;

  return showDialog(
    context: context,
    // StatefulBuilder, damit eine Fehlermeldung im Dialog erscheinen kann
    builder: (context) => StatefulBuilder(
      builder: (context, setDialogState) => AlertDialog(
        title: Text(titel),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: betragController,
              autofocus: true,
              keyboardType: const TextInputType.numberWithOptions(decimal: true),
              decoration: InputDecoration(labelText: 'Betrag in CHF', errorText: fehler),
            ),
            TextField(
              controller: notizController,
              decoration: InputDecoration(labelText: notizLabel),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Abbrechen'),
          ),
          ElevatedButton(
            onPressed: () {
              final betrag = parseBetrag(betragController.text);
              if (betrag == null) {
                setDialogState(() {
                  fehler = 'Bitte einen Betrag über 0 eingeben';
                });
                return;
              }
              Navigator.of(context).pop((betrag: betrag, notiz: notizController.text.trim()));
            },
            child: const Text('Hinzufügen'),
          ),
        ],
      ),
    ),
  );
}

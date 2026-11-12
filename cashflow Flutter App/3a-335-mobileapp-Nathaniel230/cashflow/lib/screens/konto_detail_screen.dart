import 'package:flutter/material.dart';
import '../database_service.dart';
import '../helpers.dart';
import '../models/konto.dart';

/// Detailansicht eines Kontos: Einnahmen/Ausgaben erfassen, Transaktionen ansehen
/// und löschen (zur Seite wischen), Konto löschen.
class KontoDetailScreen extends StatefulWidget {
  final Konto konto;
  const KontoDetailScreen({super.key, required this.konto});

  @override
  State<KontoDetailScreen> createState() => _KontoDetailScreenState();
}

class _KontoDetailScreenState extends State<KontoDetailScreen> {
  late Konto _konto;
  List<Map<String, dynamic>> _transaktionen = [];

  @override
  void initState() {
    super.initState();
    _konto = widget.konto;
    _reload();
  }

  // Konto und Transaktionen neu aus der Datenbank laden
  Future<void> _reload() async {
    final db = DatabaseService();
    final kontoMap = await db.getKonto(_konto.id!);
    final transaktionen = await db.getTransaktionenForKonto(_konto.id!);
    if (kontoMap == null || !mounted) return;
    setState(() {
      _konto = Konto.fromMap(kontoMap);
      _transaktionen = transaktionen;
    });
  }

  Future<void> _addTransaktion({required bool isEinnahme}) async {
    final eingabe = await showBetragDialog(
      context,
      titel: isEinnahme ? 'Einnahme hinzufügen' : 'Ausgabe hinzufügen',
      notizLabel: isEinnahme ? 'Wofür? (z.B. Lohn)' : 'Wofür? (z.B. Einkauf)',
    );
    if (eingabe == null) return;

    // Ausgaben werden negativ gespeichert
    await DatabaseService().insertTransaktion(
      _konto.id!,
      isEinnahme ? eingabe.betrag : -eingabe.betrag,
      isEinnahme ? 'Einnahme' : 'Ausgabe',
      notiz: eingabe.notiz,
    );
    await _reload();
  }

  Future<void> _deleteTransaktion(Map<String, dynamic> t) async {
    await DatabaseService().deleteTransaktion(t['id'] as int);
    await _reload();
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('${t['beschreibung']} über ${chf((t['betrag'] as double).abs())} gelöscht')),
    );
  }

  Future<void> _deleteKonto() async {
    final bestaetigt = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Konto löschen'),
        content: Text(
            'Möchtest du das Konto "${_konto.name}" wirklich löschen? Alle zugehörigen Transaktionen werden auch gelöscht.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Abbrechen'),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red, foregroundColor: Colors.white),
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Löschen'),
          ),
        ],
      ),
    );
    if (bestaetigt != true) return;

    await DatabaseService().deleteKonto(_konto.id!);
    if (mounted) Navigator.of(context).pop(); // zurück zur Kontenliste
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(_konto.name),
        actions: [
          IconButton(
            icon: const Icon(Icons.delete_outline),
            tooltip: 'Konto löschen',
            onPressed: _deleteKonto,
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          // Kontostand
          Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Kontostand', style: TextStyle(color: Colors.grey)),
                  Text(
                    chf(_konto.saldo),
                    style: TextStyle(fontSize: 30, fontWeight: FontWeight.bold, color: betragFarbe(_konto.saldo)),
                  ),
                  const SizedBox(height: 4),
                  Text('Inkl. Schulden: ${chf(_konto.saldoMitSchulden)}',
                      style: const TextStyle(color: Colors.grey)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: FilledButton.icon(
                  icon: const Icon(Icons.add),
                  label: const Text('Einnahme'),
                  style: FilledButton.styleFrom(backgroundColor: Colors.green),
                  onPressed: () => _addTransaktion(isEinnahme: true),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: FilledButton.icon(
                  icon: const Icon(Icons.remove),
                  label: const Text('Ausgabe'),
                  style: FilledButton.styleFrom(backgroundColor: Colors.red),
                  onPressed: () => _addTransaktion(isEinnahme: false),
                ),
              ),
            ],
          ),
          const SizedBox(height: 28),
          const Text('Transaktionen', style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          const Text('Zum Löschen zur Seite wischen', style: TextStyle(fontSize: 12, color: Colors.grey)),
          const SizedBox(height: 8),
          if (_transaktionen.isEmpty) const Text('Noch keine Transaktionen'),
          for (final t in _transaktionen) _buildTransaktion(t),
        ],
      ),
    );
  }

  Widget _buildTransaktion(Map<String, dynamic> t) {
    final betrag = t['betrag'] as double;
    final notiz = (t['notiz'] as String?) ?? '';
    final typ = t['beschreibung'] as String;

    // Dismissible: Eintrag zur Seite wischen, um ihn zu löschen
    return Dismissible(
      key: ValueKey(t['id']),
      background: Container(
        color: Colors.red,
        alignment: Alignment.centerRight,
        padding: const EdgeInsets.only(right: 20),
        child: const Icon(Icons.delete, color: Colors.white),
      ),
      onDismissed: (_) => _deleteTransaktion(t),
      child: ListTile(
        contentPadding: EdgeInsets.zero,
        title: Text(notiz.isEmpty ? typ : notiz),
        subtitle: Text('$typ · ${datum(t['datum'] as String)}'),
        trailing: Text(
          chf(betrag),
          style: TextStyle(color: betragFarbe(betrag), fontWeight: FontWeight.w600),
        ),
      ),
    );
  }
}

import 'package:flutter/material.dart';
import '../database_service.dart';
import '../helpers.dart';

/// Schulden pro Konto erfassen und als bezahlt markieren.
class SchuldenScreen extends StatefulWidget {
  const SchuldenScreen({super.key});

  @override
  State<SchuldenScreen> createState() => _SchuldenScreenState();
}

class _SchuldenScreenState extends State<SchuldenScreen> {
  late Future<List<Map<String, dynamic>>> _kontenFuture;
  Future<List<Map<String, dynamic>>> _schuldenFuture = Future.value([]);
  int? _selectedKontoId;

  @override
  void initState() {
    super.initState();
    _kontenFuture = DatabaseService().getKonten();
  }

  // Schulden des ausgewählten Kontos (Transaktionen mit Beschreibung "Schuld")
  Future<List<Map<String, dynamic>>> _ladeSchulden(int kontoId) async {
    final transaktionen = await DatabaseService().getTransaktionenForKonto(kontoId);
    return transaktionen.where((t) => t['beschreibung'] == DatabaseService.schuld).toList();
  }

  void _selectKonto(int kontoId) {
    setState(() {
      _selectedKontoId = kontoId;
      _schuldenFuture = _ladeSchulden(kontoId);
    });
  }

  Future<void> _refresh() async {
    setState(() {
      _kontenFuture = DatabaseService().getKonten();
      if (_selectedKontoId != null) _schuldenFuture = _ladeSchulden(_selectedKontoId!);
    });
    await _kontenFuture;
  }

  /// ichSchulde = true: negativer Betrag, sonst positiver Betrag
  Future<void> _addSchuld(int kontoId, {required bool ichSchulde}) async {
    final eingabe = await showBetragDialog(
      context,
      titel: ichSchulde ? 'Ich schulde jemandem' : 'Mir schuldet jemand',
      notizLabel: 'Wer? (z.B. Max)',
    );
    if (eingabe == null) return;

    await DatabaseService().insertTransaktion(
      kontoId,
      ichSchulde ? -eingabe.betrag : eingabe.betrag,
      DatabaseService.schuld,
      notiz: eingabe.notiz, // Name der Person
    );
    await _refresh();
  }

  Future<void> _schuldBezahlt(int transaktionId) async {
    final bezahlt = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Schuld bezahlt?'),
        content: const Text('Möchtest du diese Schuld als bezahlt markieren?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(false),
            child: const Text('Abbrechen'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.of(context).pop(true),
            child: const Text('Bezahlt'),
          ),
        ],
      ),
    );
    if (bezahlt != true) return;

    await DatabaseService().deleteTransaktion(transaktionId);
    await _refresh();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Schulden'), centerTitle: true),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _refresh,
          child: FutureBuilder<List<Map<String, dynamic>>>(
            future: _kontenFuture,
            builder: (context, snapshot) {
              if (snapshot.connectionState == ConnectionState.waiting) {
                return const Center(child: CircularProgressIndicator());
              }
              final konten = snapshot.data ?? [];
              if (konten.isEmpty) {
                return const Center(child: Text('Keine Konten vorhanden'));
              }
              return ListView(
                children: [
                  for (final konto in konten) _buildKontoKarte(konto),
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _buildKontoKarte(Map<String, dynamic> konto) {
    final kontoId = konto['id'] as int;
    final istAusgewaehlt = _selectedKontoId == kontoId;

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      elevation: 4,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      color: Colors.white,
      child: InkWell(
        onTap: () => _selectKonto(kontoId),
        borderRadius: BorderRadius.circular(16),
        child: Padding(
          padding: const EdgeInsets.all(20.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                konto['name'].toString(),
                style: const TextStyle(
                    fontSize: 22, fontWeight: FontWeight.bold, color: Colors.deepPurple),
              ),
              // Buttons und Schulden nur beim angetippten Konto anzeigen
              if (istAusgewaehlt) ...[
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton(
                        onPressed: () => _addSchuld(kontoId, ichSchulde: true),
                        child: const Text('Ich schulde jemandem'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: ElevatedButton(
                        onPressed: () => _addSchuld(kontoId, ichSchulde: false),
                        child: const Text('Mir schuldet jemand'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                _buildSchuldenListe(),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildSchuldenListe() {
    return FutureBuilder<List<Map<String, dynamic>>>(
      future: _schuldenFuture,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }
        final schulden = snapshot.data ?? [];
        if (schulden.isEmpty) return const Text('Keine offenen Schulden');

        final summe = schulden.fold<double>(0, (sum, s) => sum + (s['betrag'] as double));

        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Schulden: ${chf(summe)}', style: const TextStyle(fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            const Text('Antippen, wenn bezahlt', style: TextStyle(fontSize: 12, color: Colors.grey)),
            for (final s in schulden) _buildSchuld(s),
          ],
        );
      },
    );
  }

  // Eine Schuld, z.B. "Ich schulde Max" oder "Lea schuldet mir"
  Widget _buildSchuld(Map<String, dynamic> s) {
    final betrag = s['betrag'] as double;
    final person = (s['notiz'] as String?) ?? '';
    final ichSchulde = betrag < 0;

    String text;
    if (person.isEmpty) {
      text = ichSchulde ? 'Ich schulde jemandem' : 'Mir schuldet jemand';
    } else {
      text = ichSchulde ? 'Ich schulde $person' : '$person schuldet mir';
    }

    return ListTile(
      contentPadding: EdgeInsets.zero,
      dense: true,
      leading: Icon(ichSchulde ? Icons.arrow_upward : Icons.arrow_downward, color: betragFarbe(betrag)),
      title: Text(text),
      subtitle: Text('seit ${datum(s['datum'] as String)}'),
      trailing: Text(chf(betrag.abs()), style: TextStyle(color: betragFarbe(betrag), fontWeight: FontWeight.w600)),
      onTap: () => _schuldBezahlt(s['id'] as int),
    );
  }
}

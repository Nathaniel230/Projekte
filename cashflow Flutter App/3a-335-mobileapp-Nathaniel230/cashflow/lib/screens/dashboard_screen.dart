import 'package:flutter/material.dart';
import '../database_service.dart';
import '../helpers.dart';

/// Übersicht: alle Konten, Gesamtsaldo und Summe der Schulden.
class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  late Future<_DashboardDaten> _datenFuture;

  @override
  void initState() {
    super.initState();
    _datenFuture = _ladeDaten();
  }

  // Konten und Schulden gleichzeitig laden
  Future<_DashboardDaten> _ladeDaten() async {
    final db = DatabaseService();
    final konten = await db.getKonten();
    final schulden = await db.getSchulden();
    return _DashboardDaten(konten, schulden);
  }

  Future<void> _refresh() async {
    setState(() {
      _datenFuture = _ladeDaten();
    });
    await _datenFuture;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('CashFlow'), centerTitle: true),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: FutureBuilder<_DashboardDaten>(
          future: _datenFuture,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return const Center(child: CircularProgressIndicator());
            }
            final daten = snapshot.data;
            if (daten == null || daten.konten.isEmpty) {
              return const Center(child: Text('Keine Konten vorhanden'));
            }

            final gesamtsaldo =
                daten.konten.fold<double>(0, (sum, k) => sum + (k['saldo'] as double));
            // Schulden sind mit Vorzeichen gespeichert:
            // "Ich schulde jemandem" = negativ, "Mir schuldet jemand" = positiv
            final schuldenSumme =
                daten.schulden.fold<double>(0, (sum, s) => sum + (s['betrag'] as double));
            final saldoMitSchulden = gesamtsaldo + schuldenSumme;

            return RefreshIndicator(
              onRefresh: _refresh,
              child: ListView(
                children: [
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Kontenübersicht',
                            style: TextStyle(
                              fontSize: 19,
                              fontWeight: FontWeight.bold,
                              color: Colors.deepPurple,
                            ),
                          ),
                          const SizedBox(height: 12),
                          for (final konto in daten.konten)
                            _BetragZeile(
                              label: konto['name'].toString(),
                              betrag: konto['saldo'] as double,
                            ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 20),
                  // Gesamtsaldo + Schulden = was man wirklich hat
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        children: [
                          _BetragZeile(label: 'Gesamtsaldo', betrag: gesamtsaldo),
                          _BetragZeile(label: 'Schulden', betrag: schuldenSumme, mitVorzeichen: true),
                          const Divider(),
                          _BetragZeile(label: 'Gesamtsaldo inkl. Schulden', betrag: saldoMitSchulden, fett: true),
                          const Align(
                            alignment: Alignment.centerLeft,
                            child: Text(
                              'Schulden: − wenn du jemandem etwas schuldest, + wenn dir jemand etwas schuldet',
                              style: TextStyle(fontSize: 12, color: Colors.grey),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }
}

class _DashboardDaten {
  final List<Map<String, dynamic>> konten;
  final List<Map<String, dynamic>> schulden;
  _DashboardDaten(this.konten, this.schulden);
}

/// Eine Zeile "Label ........ 12.50 CHF"
class _BetragZeile extends StatelessWidget {
  final String label;
  final double betrag;
  final bool fett;
  final bool mitVorzeichen; // "+" vor positive Beträge, z.B. "+20.00 CHF"

  const _BetragZeile({
    required this.label,
    required this.betrag,
    this.fett = false,
    this.mitVorzeichen = false,
  });

  @override
  Widget build(BuildContext context) {
    final plus = mitVorzeichen && betrag > 0 ? '+' : '';
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: TextStyle(fontSize: 16, fontWeight: fett ? FontWeight.bold : null)),
          Text(
            '$plus${chf(betrag)}',
            style: TextStyle(
              color: betragFarbe(betrag),
              fontWeight: fett ? FontWeight.bold : FontWeight.w500,
              fontSize: 16,
            ),
          ),
        ],
      ),
    );
  }
}

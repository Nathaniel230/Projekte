import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import '../database_service.dart';
import '../helpers.dart';

/// Kuchendiagramm: wie ist das Geld auf die Konten verteilt?
class StatistikScreen extends StatelessWidget {
  const StatistikScreen({super.key});

  static const List<Color> _farben = [
    Colors.blue,
    Colors.green,
    Colors.orange,
    Colors.purple,
    Colors.red,
    Colors.teal,
    Colors.amber,
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Statistiken'), centerTitle: true),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Einnahmen und Ausgaben',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 12),
              FutureBuilder<Map<String, double>>(
                future: DatabaseService().getSummenProTyp(),
                builder: (context, snapshot) {
                  if (!snapshot.hasData) return const LinearProgressIndicator();
                  return _buildEinnahmenAusgaben(snapshot.data!);
                },
              ),
              const SizedBox(height: 32),
              const Text('Saldoverteilung',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              FutureBuilder<List<Map<String, dynamic>>>(
                future: DatabaseService().getKonten(),
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Center(child: CircularProgressIndicator());
                  }
                  final konten = snapshot.data ?? [];
                  if (konten.isEmpty) return const Text('Keine Konten vorhanden');
                  return _buildPieChart(konten);
                },
              ),
            ],
          ),
        ),
      ),
    );
  }

  // Einnahmen, Ausgaben und Differenz mit einem Balken, der das Verhältnis zeigt
  Widget _buildEinnahmenAusgaben(Map<String, double> summen) {
    final einnahmen = summen['Einnahme'] ?? 0;
    final ausgaben = (summen['Ausgabe'] ?? 0).abs(); // Ausgaben sind negativ gespeichert
    final total = einnahmen + ausgaben;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            _zeile('Einnahmen', einnahmen, Colors.green),
            _zeile('Ausgaben', -ausgaben, Colors.red),
            const Divider(),
            _zeile('Differenz', einnahmen - ausgaben, betragFarbe(einnahmen - ausgaben)),
            const SizedBox(height: 12),
            ClipRRect(
              borderRadius: BorderRadius.circular(4),
              child: LinearProgressIndicator(
                value: total == 0 ? 0 : einnahmen / total,
                minHeight: 8,
                color: Colors.green,
                backgroundColor: total == 0 ? Colors.grey.shade300 : Colors.red,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _zeile(String label, double betrag, Color farbe) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label),
          Text(chf(betrag), style: TextStyle(color: farbe, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }

  Widget _buildPieChart(List<Map<String, dynamic>> konten) {
    final hatSaldo = konten.any((k) => (k['saldo'] as double) != 0);
    if (!hatSaldo) return const Text('Keine Salden vorhanden');

    return Column(
      children: [
        SizedBox(
          height: 220,
          child: PieChart(
            PieChartData(
              sectionsSpace: 2,
              centerSpaceRadius: 40,
              sections: [
                for (var i = 0; i < konten.length; i++)
                  PieChartSectionData(
                    value: (konten[i]['saldo'] as double).abs(),
                    title: '',
                    color: _farben[i % _farben.length],
                    radius: 60,
                  ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        // Legende
        Wrap(
          spacing: 12,
          children: [
            for (var i = 0; i < konten.length; i++)
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(width: 16, height: 16, color: _farben[i % _farben.length]),
                  const SizedBox(width: 6),
                  Text('${konten[i]['name']} (${chf(konten[i]['saldo'] as double)})',
                      style: const TextStyle(fontSize: 13)),
                ],
              ),
          ],
        ),
      ],
    );
  }
}

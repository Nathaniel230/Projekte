import 'package:flutter/material.dart';
import '../database_service.dart';
import '../helpers.dart';
import '../models/konto.dart';
import 'konto_detail_screen.dart';

/// Liste aller Konten. Tippen öffnet die Detailansicht.
class KontenScreen extends StatefulWidget {
  const KontenScreen({super.key});

  @override
  State<KontenScreen> createState() => _KontenScreenState();
}

class _KontenScreenState extends State<KontenScreen> {
  late Future<List<Konto>> _kontenFuture;

  @override
  void initState() {
    super.initState();
    _kontenFuture = _fetchKonten();
  }

  Future<List<Konto>> _fetchKonten() async {
    final kontenMaps = await DatabaseService().getKonten();
    return kontenMaps.map(Konto.fromMap).toList();
  }

  // Wichtig: setState darf kein Future zurückgeben, darum geschweifte Klammern
  void _reload() {
    setState(() {
      _kontenFuture = _fetchKonten();
    });
  }

  Future<void> _addKonto() async {
    final name = await showEingabeDialog(context,
        titel: 'Neues Konto anlegen', hinweis: 'Kontoname');
    if (name == null || name.trim().isEmpty) return;

    await DatabaseService().insertKonto(name.trim());
    _reload();
  }

  Future<void> _openKontoDetail(Konto konto) async {
    // Detailseite mit Fade-Animation öffnen
    await Navigator.of(context).push(
      PageRouteBuilder(
        pageBuilder: (context, animation, secondaryAnimation) => KontoDetailScreen(konto: konto),
        transitionsBuilder: (context, animation, secondaryAnimation, child) =>
            FadeTransition(opacity: animation, child: child),
      ),
    );
    _reload(); // Kontostand kann sich in der Detailansicht geändert haben
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: FutureBuilder<List<Konto>>(
                future: _kontenFuture,
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Center(child: CircularProgressIndicator());
                  }
                  final konten = snapshot.data ?? [];
                  if (konten.isEmpty) {
                    return const Center(child: Text('Keine Konten vorhanden'));
                  }
                  return ListView.builder(
                    itemCount: konten.length,
                    itemBuilder: (context, index) => _KontoKarte(
                      konto: konten[index],
                      index: index,
                      onTap: () => _openKontoDetail(konten[index]),
                    ),
                  );
                },
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(16.0),
              child: SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: _addKonto,
                  child: const Text('Konto hinzufügen'),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Karte für ein Konto, wird beim Laden von unten eingeblendet.
class _KontoKarte extends StatelessWidget {
  final Konto konto;
  final int index;
  final VoidCallback onTap;

  const _KontoKarte({required this.konto, required this.index, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: 500 + index * 100),
      builder: (context, value, child) => Opacity(
        opacity: value,
        child: Transform.translate(offset: Offset(0, (1 - value) * 40), child: child),
      ),
      child: Card(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        elevation: 3,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(14),
          child: Padding(
            padding: const EdgeInsets.all(18.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  konto.name,
                  style: const TextStyle(
                      fontSize: 19, fontWeight: FontWeight.bold, color: Colors.deepPurple),
                ),
                const SizedBox(height: 10),
                Text(
                  'Kontostand: ${chf(konto.saldo)}',
                  style: TextStyle(color: betragFarbe(konto.saldo), fontWeight: FontWeight.w500),
                ),
                Text(
                  'Kontostand inkl. Schulden: ${chf(konto.saldoMitSchulden)}',
                  style: const TextStyle(fontSize: 15, color: Colors.grey),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

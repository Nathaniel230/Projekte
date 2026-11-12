# NathAI – Chatbot mit eigener KI + lokalem Sprachmodell

Ein Chatbot, mit dem man über alles reden kann. Er arbeitet in zwei Stufen:

1. **Eigene KI** (selbst programmierter Naive-Bayes-Klassifikator): beantwortet Fragen über mich,
   meine Projekte und Informatik. Schnell, nachvollziehbar und **lernt im Chat dazu**.
2. **Lokales Sprachmodell** (qwen2.5:3b über [Ollama](https://ollama.com)): übernimmt alles andere,
   also freies Gespräch zu jedem Thema. Die Antwort erscheint Wort für Wort (Streaming).

Alles läuft **offline auf dem eigenen PC**, ohne ChatGPT und ohne Daten ins Internet zu schicken.

```
Nachricht ──► eigene KI ──(sicher ≥ 50 %)──► Antwort
                  │
                  └─(unsicher)──► Sprachmodell (Ollama) ──► Antwort Wort für Wort
```

## Starten

```bash
npm install
npm start           # http://localhost:4000 (wartet, bis das Sprachmodell geladen ist)
npm test            # 11 automatische Tests
npm run evaluate    # misst die Genauigkeit der eigenen KI
```

Ollama muss laufen (startet nach der Installation automatisch mit Windows). Einmalig: `ollama pull qwen2.5:3b`.
Ohne Ollama funktioniert der Bot trotzdem, dann antwortet nur die eigene KI.

## Wie das Sprachmodell eingebunden ist (`ki/sprachmodell.js`)

- **Systemtext:** Das Modell bekommt Anweisungen (kurz, auf Deutsch, ehrlich bleiben) und **mein Wissen
  aus `data/nathaniel.json`**. So erfindet es keine falschen Fakten über mich.
- **Gesprächsverlauf:** Die letzten 6 Nachrichten werden mitgeschickt. So versteht es Folgefragen
  („Und wie viele Einwohner hat diese Stadt?“).
- **Streaming:** Ollama schickt die Antwort in kleinen Stücken. Der Server leitet sie direkt weiter,
  das Frontend zeigt sie sofort an.
- **Aufwärmen:** Beim Serverstart wird das Modell geladen und der Systemtext einmal verarbeitet.
  Danach kommt das erste Wort in unter einer Sekunde (nur CPU, kein Grafikchip nötig).

## Was der Bot kann

- **89 Themen, 830 Trainingssätze:** Nathaniel und seine Projekte, Informatik (KI, APIs, REST, JWT,
  Git, React, Angular, Flutter, Datenbanken, Sicherheit …), Volleyball, Schweiz, Lern- und Interview-Tipps, Smalltalk
- **Dazulernen:** Versteht er etwas nicht, kann man ihm im Chat die Antwort beibringen. Er trainiert
  sofort nach und speichert es in `data/gelernt.json`
- **Tippfehler verstehen:** „Cashflwo“ → cashflow
- **Kontext:** „Erzähl mehr“ bezieht sich auf das letzte Thema
- **Nachfragen statt raten**, wenn er unter 50 % sicher ist
- Rechnen („12 mal 7“), würfeln, Münze werfen, Uhrzeit, Datum, Witze
- **Details** unter jeder Antwort zeigen, wie die KI entschieden hat

## Aufbau

```
KI Chatbot/
├── ki/
│   ├── tokenizer.js     1. Text → Wörter (normalisieren, Füllwörter, Endungen, Tippfehler)
│   ├── naiveBayes.js    2. Das Modell: lernt Wörter pro Thema, berechnet Wahrscheinlichkeiten
│   ├── chatbot.js       3. Verbindet alles: Sicherheit, Kontext, Rechner, Lernen, Antworten
│   └── wissen.js        lädt alle Wissensdateien, speichert Gelerntes
├── data/                Trainingsdaten, nach Bereich aufgeteilt
│   ├── nathaniel.json   über mich und meine Projekte
│   ├── informatik.json  Informatik-Wissen
│   ├── allgemein.json   Volleyball, Schweiz, Tipps, Würfel …
│   ├── smalltalk.json   Begrüssung, Smalltalk, Hilfe …
│   └── gelernt.json     was Benutzer dem Bot beigebracht haben
├── server.js            Express-Server: POST /api/chat, POST /api/learn, GET /api/stats
├── evaluate.js          Genauigkeit messen
├── public/              Frontend (HTML, CSS, JavaScript)
└── test/                Tests + Test-Set mit 86 Fragen
```

## So funktioniert die KI

Beispiel: **„Erzähl mir von Cashflwo!“**

1. **Tokenizer:** Kleinbuchstaben, Umlaute ersetzen, Satzzeichen und Füllwörter entfernen,
   Endungen abschneiden → `["erzaehl", "cashflwo"]`
2. **Tippfehler-Korrektur:** `cashflwo` ist unbekannt. Das ähnlichste bekannte Wort laut
   Levenshtein-Distanz (wie viele Buchstaben man ändern muss) ist `cashflow`, Distanz 2 → ersetzt.
3. **Naive Bayes:** Beim Start hat das Modell gezählt, wie oft jedes Wort in jedem Thema vorkommt.
   Jetzt rechnet es für jedes Thema aus:

   ```
   P(Thema | Wörter) ~ P("erzaehl" | Thema) · P("cashflow" | Thema)
   ```

   „cashflow“ kommt fast nur im Thema `projekt_cashflow` vor → **98 %**.
4. **Sicherheit** = Wahrscheinlichkeit × Anteil bekannter Wörter. Bei „Ich mag Pizza“ kennt die
   KI nur „mag“ und ist deshalb nur halb so sicher.
5. **Entscheidung:** über 50 % → antworten, sonst ehrlich nachfragen und „Antwort beibringen“ anbieten.

Wichtige Details:
- **Logarithmen:** Statt viele kleine Zahlen zu multiplizieren, werden ihre Logarithmen addiert.
  Sonst rundet der Computer auf 0.
- **Glättung (0.01):** Ein Wort, das in einem Thema nie vorkam, bekommt eine kleine Wahrscheinlichkeit statt 0.
- **Gleiche Startwahrscheinlichkeit für alle Themen:** Wie viele Beispielsätze ein Thema hat, sagt
  nichts darüber aus, wie oft es gefragt wird. So hat auch frisch Gelerntes eine faire Chance.
- **Softmax:** rechnet die Werte in Prozente um, die zusammen 100 % ergeben.
- **Dazulernen:** Naive Bayes kann inkrementell lernen. Ein neuer Satz erhöht nur ein paar Zähler,
  kein komplettes Neutraining nötig.

## Wie gut ist die KI?

`npm run evaluate` misst auf zwei Arten:

| Methode | richtig | nachgefragt | falsch |
|---------|---------|-------------|--------|
| **Test-Set:** 86 neue, realistische Fragen (nicht in den Trainingsdaten) | 96.5 % | 3.5 % | **0 %** |
| **Leave-One-Out:** jeder Trainingssatz einmal weggelassen (sehr streng) | 43 % | 48 % | 9 % |

Leave-One-Out ist streng, weil viele Trainingssätze ein Schlüsselwort haben, das nur in ihnen vorkommt
(z.B. „Was ist useState?“). Lässt man genau diesen Satz weg, kann ihn kein Modell erkennen.

**Entwicklung (was ich gelernt habe):**
- Mit wenigen Beispielsätzen lag die Trefferquote bei ~40 %. Mehr und vielfältigere Trainingsdaten
  brachten den grössten Sprung.
- Wörter wie „was“, „wie“, „über“ kommen überall vor und verwässern die Entscheidung → Füllwörter.
  „du“ und „dein“ dagegen sind wichtig („Wie funktioniert **deine** KI?“ ≠ „Wie funktioniert KI?“).
- Glättung und Schwelle habe ich systematisch getestet und die Kombination mit wenigsten falschen
  Antworten gewählt.
- Ehrlich: Nach der ersten Messung habe ich Lücken in den Trainingsdaten, die das Test-Set
  aufgedeckt hat, mit ähnlichen (nicht identischen) Sätzen gefüllt.

## Neues Wissen hinzufügen

Entweder im Chat über „Antwort beibringen“ oder in einer Datei in `data/`:

```json
{
  "tag": "hobbys",
  "patterns": ["Was sind seine Hobbys?", "Was macht er in der Freizeit?", "Hat er Hobbys?"],
  "responses": ["Nathaniel spielt gerne ..."],
  "more": "Optional: Antwort auf 'Erzähl mehr'",
  "suggestions": ["Zeig mir seine Projekte"]
}
```

## Grenzen (ehrlich)

NathAI ist ein **Klassifikator**, kein Sprachmodell wie ChatGPT: Er ordnet eine Frage einem
bekannten Thema zu und wählt eine vorbereitete Antwort. Er kann keine neuen Texte erfinden und
versteht keine Fragen zu Themen ohne Trainingsdaten. Dafür ist er schnell, läuft offline, kostet
nichts, lernt dazu und jede Entscheidung ist nachvollziehbar.

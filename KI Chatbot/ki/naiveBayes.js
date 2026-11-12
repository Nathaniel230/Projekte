// Schritt 2 der KI: Das Modell. Ein Naive-Bayes-Klassifikator.
//
// Idee: Beim Training zählt das Modell, wie oft jedes Wort in jedem Thema vorkommt.
// Bei einer neuen Nachricht rechnet es für jedes Thema aus, wie wahrscheinlich es ist,
// dass diese Wörter zu ihm gehören, und nimmt das Thema mit der höchsten Wahrscheinlichkeit.
//
// Formel:  P(Thema | Wörter)  ~  P(Wort1 | Thema) · P(Wort2 | Thema) · ...
// "Naiv", weil angenommen wird, dass die Wörter unabhängig voneinander sind.
//
// Alle Themen starten gleich wahrscheinlich: Wie viele Beispielsätze ein Thema hat,
// sagt nichts darüber aus, wie oft es gefragt wird. So hat auch Neugelerntes eine Chance.

class NaiveBayes {
  // smoothing = "Glättung": wie stark ein Wort zählt, das in einem Thema nie vorkam
  constructor(smoothing = 0.01) {
    this.smoothing = smoothing;
    this.wordCounts = {}; // wordCounts["begruessung"]["hallo"] = 3
    this.totalWords = {}; // Anzahl Wörter pro Thema
    this.totalExamples = 0; // Anzahl gelernter Sätze (nur für die Statistik)
    this.vocabulary = new Set(); // alle bekannten Wörter
  }

  // Einen Beispielsatz lernen: nur Zähler erhöhen
  train(tokens, label) {
    this.wordCounts[label] ??= {};
    this.totalWords[label] ??= 0;
    this.totalExamples++;

    for (const word of tokens) {
      this.wordCounts[label][word] = (this.wordCounts[label][word] ?? 0) + 1;
      this.totalWords[label]++;
      this.vocabulary.add(word);
    }
  }

  // Gibt alle Themen mit Wahrscheinlichkeit zurück, das wahrscheinlichste zuerst
  predict(tokens) {
    const knownWords = tokens.filter((word) => this.vocabulary.has(word));
    if (knownWords.length === 0) return [];

    const vocabSize = this.vocabulary.size;

    // Mit Logarithmen rechnen: Statt viele kleine Zahlen zu multiplizieren, werden ihre
    // Logarithmen addiert (sonst werden die Zahlen so klein, dass der Computer 0 daraus macht)
    const scores = Object.keys(this.wordCounts).map((label) => {
      let logProbability = 0;
      for (const word of knownWords) {
        const count = this.wordCounts[label][word] ?? 0;
        // Glättung: Ein Wort, das im Thema nie vorkam, bekommt eine kleine Wahrscheinlichkeit statt 0
        logProbability += Math.log((count + this.smoothing) / (this.totalWords[label] + this.smoothing * vocabSize));
      }
      return { label, logProbability };
    });

    // Softmax: Log-Werte in Prozente umrechnen, die zusammen 100% ergeben
    const max = Math.max(...scores.map((s) => s.logProbability));
    const exps = scores.map((s) => ({ label: s.label, value: Math.exp(s.logProbability - max) }));
    const sum = exps.reduce((total, s) => total + s.value, 0);

    return exps
      .map((s) => ({ label: s.label, probability: s.value / sum }))
      .sort((a, b) => b.probability - a.probability);
  }
}

module.exports = NaiveBayes;

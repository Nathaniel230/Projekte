// Schritt 1 der KI: Text in Wörter (Tokens) zerlegen, die das Modell vergleichen kann.
// "Erzähl mir von den Projekten!"  ->  ["erzaehl", "projekt"]

// Füllwörter, die keine Bedeutung tragen.
// Bewusst NICHT dabei: "du", "dein", "dir". Sie zeigen, dass es um den Bot selbst geht
// ("Wie funktioniert deine KI?" ist etwas anderes als "Wie funktioniert KI?").
const STOPWORDS = new Set([
  'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer',
  'und', 'oder', 'aber', 'mir', 'mich', 'mal', 'doch', 'ja', 'noch', 'auch', 'so',
  'zu', 'im', 'in', 'am', 'an', 'auf', 'mit', 'von', 'vom', 'zum', 'zur', 'beim',
  'fuer', 'ueber', 'zwischen', 'bitte', 'denn', 'eigentlich', 'etwas', 'einfach', 'genau',
  'ich', 'es', 'ist', 'sind', 'hat', 'hast', 'seine', 'seinen', 'sein', 'seiner',
  'dieser', 'diese', 'dieses',
  // Fragewörter und Allerweltswörter, die in fast jeder Frage vorkommen
  'was', 'wie', 'welche', 'welcher', 'welches', 'welchen', 'welchem', 'man', 'gibt', 'bedeutet', 'heisst',
  'braucht', 'wofuer', 'wozu',
]);

// Endungen, die abgeschnitten werden, damit "Projekte" und "Projekten" gleich sind
const SUFFIXES = ['ungen', 'ung', 'en', 'er', 'es', 'em', 'e', 'n', 's'];

// Kleinbuchstaben, Umlaute ersetzen, Satzzeichen entfernen
function normalize(text) {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9\s]/g, ' ');
}

// Sehr einfaches "Stemming": Endung abschneiden, aber mindestens 4 Buchstaben behalten
function stem(word) {
  for (const suffix of SUFFIXES) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 4) {
      return word.slice(0, -suffix.length);
    }
  }
  return word;
}

function tokenize(text) {
  return normalize(text)
    .split(/\s+/)
    .filter((word) => word && !STOPWORDS.has(word))
    .map(stem);
}

// Levenshtein-Distanz: Wie viele Buchstaben muss man ändern, damit zwei Wörter gleich sind?
// "projeckt" -> "projekt" = 1
function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1, // Buchstabe löschen
        dp[i][j - 1] + 1, // Buchstabe einfügen
        dp[i - 1][j - 1] + cost // Buchstabe ersetzen
      );
    }
  }
  return dp[a.length][b.length];
}

// Unbekannte Wörter durch das ähnlichste bekannte Wort ersetzen (Tippfehler-Korrektur)
function correctTypos(tokens, vocabulary) {
  const corrections = [];

  const corrected = tokens.map((word) => {
    // Kurze Wörter nicht korrigieren: "nach" wäre sonst schnell "mach"
    if (vocabulary.has(word) || word.length < 5) return word;

    // Längere Wörter dürfen mehr Fehler haben
    const maxDistance = word.length >= 8 ? 2 : 1;
    let best = null;
    let bestDistance = Infinity;
    for (const known of vocabulary) {
      const distance = levenshtein(word, known);
      if (distance < bestDistance) {
        best = known;
        bestDistance = distance;
      }
    }

    if (bestDistance <= maxDistance) {
      corrections.push({ from: word, to: best });
      return best;
    }
    return word;
  });

  return { tokens: corrected, corrections };
}

module.exports = { tokenize, levenshtein, correctTypos };

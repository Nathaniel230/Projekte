// Schritt 3: Der Chatbot. Verbindet Tokenizer, Modell, Kontext und kleine "Skills".
const NaiveBayes = require('./naiveBayes');
const { tokenize, correctTypos } = require('./tokenizer');

// Unter dieser Sicherheit sagt der Bot lieber "Das habe ich nicht verstanden"
const MIN_CONFIDENCE = 0.5;

const pickRandom = (list) => list[Math.floor(Math.random() * list.length)];

class Chatbot {
  constructor(intents) {
    this.intents = [...intents];
    this.model = new NaiveBayes();

    // Training: jeden Beispielsatz in Wörter zerlegen und dem Modell zeigen
    for (const intent of this.intents) {
      for (const pattern of intent.patterns) {
        this.model.train(tokenize(pattern), intent.tag);
      }
    }
  }

  // Live dazulernen: neue Frage + Antwort als eigenes Thema.
  // Naive Bayes kann inkrementell lernen, es werden nur ein paar Zähler erhöht.
  learn(question, answer) {
    const intent = {
      tag: `gelernt_${Date.now()}`,
      patterns: [question],
      responses: [answer],
    };
    this.intents.push(intent);
    this.model.train(tokenize(question), intent.tag);
    return intent;
  }

  get stats() {
    return {
      intents: this.intents.length,
      examples: this.model.totalExamples,
      words: this.model.vocabulary.size,
      threshold: MIN_CONFIDENCE,
    };
  }

  findIntent(tag) {
    return this.intents.find((intent) => intent.tag === tag);
  }

  // lastIntent = worüber zuletzt gesprochen wurde (für "Erzähl mehr")
  reply(message, lastIntent = null) {
    // Skill: Rechnen ("Was ist 12 * 7?") braucht keine KI
    const result = calculate(message);
    if (result !== null) {
      return { answer: `Das ergibt ${result}.`, intent: 'rechnen', confidence: 1, debug: null };
    }

    // KI: Text aufbereiten, Tippfehler korrigieren, Kategorie vorhersagen
    const rawTokens = tokenize(message);
    const { tokens, corrections } = correctTypos(rawTokens, this.model.vocabulary);
    const ranking = this.model.predict(tokens);
    const best = ranking[0];

    // Sicherheit = Wahrscheinlichkeit × Anteil der bekannten Wörter.
    // Kennt die KI nur "mag" aus "Ich mag Pizza", ist sie nur halb so sicher.
    const knownShare = tokens.length ? tokens.filter((w) => this.model.vocabulary.has(w)).length / tokens.length : 0;
    const confidence = (best?.probability ?? 0) * knownShare;

    const debug = {
      tokens,
      unknown: tokens.filter((w) => !this.model.vocabulary.has(w)),
      corrections,
      knownShare,
      ranking: ranking.slice(0, 3).map((r) => ({ intent: r.label, probability: r.probability })),
    };

    // Nicht sicher genug -> lieber nachfragen als Unsinn antworten
    if (confidence < MIN_CONFIDENCE) {
      const fallback = this.findIntent('nicht_verstanden');
      return {
        answer: pickRandom(fallback.responses),
        intent: null,
        confidence,
        suggestions: fallback.suggestions,
        canLearn: true, // Frontend bietet "Antwort beibringen" an
        debug,
      };
    }

    let intent = this.findIntent(best.label);

    // Kontext: "Erzähl mehr" bezieht sich auf das letzte Thema
    if (intent.tag === 'mehr') {
      const previous = this.findIntent(lastIntent);
      if (previous?.more) {
        return {
          answer: previous.more,
          intent: previous.tag, // Thema bleibt gleich
          confidence,
          suggestions: previous.suggestions,
          debug,
        };
      }
      // Keine vorbereitete Zusatzinfo -> das Sprachmodell soll mit dem Verlauf weitererzählen
      return { answer: pickRandom(intent.responses), intent: 'mehr', confidence, needsLanguageModel: true, debug };
    }

    return {
      answer: buildAnswer(intent),
      intent: intent.tag,
      confidence,
      suggestions: intent.suggestions,
      debug,
    };
  }
}

// Manche Antworten werden live berechnet (Uhrzeit, Datum)
function buildAnswer(intent) {
  const now = new Date();
  if (intent.action === 'uhrzeit') {
    return `Es ist ${now.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' })} Uhr.`;
  }
  if (intent.action === 'datum') {
    return `Heute ist ${now.toLocaleDateString('de-CH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.`;
  }
  if (intent.action === 'wuerfel') {
    return `🎲 Du hast eine ${Math.floor(Math.random() * 6) + 1} gewürfelt.`;
  }
  if (intent.action === 'muenze') {
    return Math.random() < 0.5 ? '🪙 Kopf! (also: Ja)' : '🪙 Zahl! (also: Nein)';
  }
  return pickRandom(intent.responses);
}

// Erkennt Rechnungen wie "3 + 4", "12 mal 7" oder "100 geteilt durch 4"
function calculate(message) {
  const expression = message
    .toLowerCase()
    .replace(/geteilt durch|durch/g, '/')
    .replace(/mal|x/g, '*')
    .replace(/plus/g, '+')
    .replace(/minus/g, '-')
    .replace(/,/g, '.')
    .replace(/[^0-9+\-*/().]/g, ''); // alles ausser Zahlen und Rechenzeichen entfernen

  // Nur rechnen, wenn es wirklich eine Rechnung ist: Zahl Operator Zahl
  if (!/\d\s*[+\-*/]\s*[\d(]/.test(expression)) return null;

  try {
    // Sicher, weil der String nur noch Zahlen und + - * / ( ) enthält
    const result = Function(`return (${expression})`)();
    if (!Number.isFinite(result)) return null;
    return Math.round(result * 1000) / 1000;
  } catch {
    return null;
  }
}

module.exports = { Chatbot, calculate, MIN_CONFIDENCE };

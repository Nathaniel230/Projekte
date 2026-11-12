// Misst, wie gut die KI ist. Zwei Methoden:
//
// 1. Test-Set: 86 realistische Fragen (test/testfragen.json), die NICHT in den Trainingsdaten stehen.
//    So prüft man, ob das Modell auch neue Formulierungen versteht.
// 2. Leave-One-Out (streng): Jeder Trainingssatz wird einmal weggelassen und muss dann erkannt werden.
//    Streng, weil viele Sätze ein Schlüsselwort haben, das nur in ihnen vorkommt.
const { loadIntents } = require('./ki/wissen');
const { Chatbot } = require('./ki/chatbot');
const testfragen = require('./test/testfragen.json');

const intents = loadIntents();

function report(title, results) {
  const correct = results.filter((r) => r.got === r.expected).length;
  const unsure = results.filter((r) => r.got !== r.expected && r.got === null).length;
  const wrong = results.length - correct - unsure;
  const percent = (n) => `${((n / results.length) * 100).toFixed(1)}%`.padStart(6);

  console.log(`\n${title} (${results.length} Fragen)`);
  console.log(`  ✅ richtig:       ${percent(correct)}  (${correct})`);
  console.log(`  🤔 nachgefragt:   ${percent(unsure)}  (${unsure})`);
  console.log(`  ❌ falsch:        ${percent(wrong)}  (${wrong})`);
  return results.filter((r) => r.got !== r.expected);
}

// 1. Test-Set
const bot = new Chatbot(intents);
const testResults = testfragen.map((t) => ({ text: t.frage, expected: t.erwartet, got: bot.reply(t.frage).intent }));
const testErrors = report('1. Test-Set mit neuen Fragen', testResults);
for (const e of testErrors) console.log(`     "${e.text}"  erwartet: ${e.expected ?? 'nachfragen'}, erkannt: ${e.got ?? 'nachfragen'}`);

// 2. Leave-One-Out
const looResults = [];
for (const intent of intents) {
  intent.patterns.forEach((pattern, index) => {
    const withoutPattern = intents.map((i) =>
      i === intent ? { ...i, patterns: i.patterns.filter((_, j) => j !== index) } : i
    );
    looResults.push({ text: pattern, expected: intent.tag, got: new Chatbot(withoutPattern).reply(pattern).intent });
  });
}
report('2. Leave-One-Out mit allen Trainingssätzen (streng)', looResults);

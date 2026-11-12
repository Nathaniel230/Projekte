// Express-Server: liefert die Webseite aus und beantwortet Nachrichten unter /api/chat
const express = require('express');
const path = require('path');
const { Chatbot } = require('./ki/chatbot');
const { loadIntents, saveLearned } = require('./ki/wissen');
const { streamLanguageModel, warmUp, MODEL } = require('./ki/sprachmodell');

const app = express();
const bot = new Chatbot(loadIntents()); // eigene KI wird beim Start mit allen Daten trainiert

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// POST /api/chat  { message: "Hallo", lastIntent: "projekte", history: [...] }
//
// 1. Die eigene KI versucht es zuerst (schnell, nachvollziehbar) -> Antwort als JSON.
// 2. Ist sie unsicher, antwortet das lokale Sprachmodell -> Antwort als Text-Stream.
app.post('/api/chat', async (req, res) => {
  const { message, lastIntent, history = [] } = req.body;

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Nachricht fehlt' });
  }

  const text = message.slice(0, 500);
  const result = bot.reply(text, lastIntent);
  if (result.intent !== null && !result.needsLanguageModel) {
    return res.json({ ...result, source: 'eigene KI' });
  }

  // Erstes Textstück abwarten: Kommt keins, läuft Ollama nicht -> "nicht verstanden"
  const pieces = streamLanguageModel(text, Array.isArray(history) ? history : [], bot.intents);
  let first;
  try {
    first = await pieces.next();
  } catch {
    return res.json({ ...result, source: 'eigene KI (Sprachmodell nicht erreichbar)' });
  }

  // Infos für die "Details" im Frontend kommen in einen Header, der Text als Stream
  const meta = { ...result, answer: undefined, intent: 'sprachmodell', canLearn: false, source: `Sprachmodell ${MODEL}` };
  res.set({
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Meta': encodeURIComponent(JSON.stringify(meta)),
  });

  try {
    if (!first.done) res.write(first.value);
    for await (const piece of pieces) res.write(piece);
  } finally {
    res.end();
  }
});

// POST /api/learn  { question: "Was ist dein Lieblingssport?", answer: "Volleyball!" }
app.post('/api/learn', (req, res) => {
  const question = String(req.body.question ?? '').trim().slice(0, 300);
  const answer = String(req.body.answer ?? '').trim().slice(0, 1000);

  if (!question || !answer) {
    return res.status(400).json({ error: 'Frage und Antwort sind nötig' });
  }

  const intent = bot.learn(question, answer); // sofort im Modell
  saveLearned(intent); // und dauerhaft in data/gelernt.json
  res.status(201).json({ message: 'Gelernt!', stats: bot.stats });
});

// Infos zum Modell für die Anzeige im Frontend
app.get('/api/stats', (req, res) => res.json(bot.stats));

const PORT = process.env.PORT || 4000;
app.listen(PORT, async () => {
  const { intents, examples, words } = bot.stats;
  console.log(`Eigene KI trainiert: ${intents} Themen, ${examples} Beispielsätze, ${words} Wörter`);
  console.log(`NathAI läuft auf http://localhost:${PORT}`);

  console.log('Sprachmodell wird geladen...');
  const ready = await warmUp(bot.intents);
  console.log(ready
    ? `Sprachmodell ${MODEL} ist geladen und bereit`
    : 'Hinweis: Ollama läuft nicht. NathAI antwortet nur mit der eigenen KI.');
});

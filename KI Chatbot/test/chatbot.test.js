// Tests mit dem eingebauten Test-Runner von Node.js: npm test
const { test } = require('node:test');
const assert = require('node:assert');
const { loadIntents } = require('../ki/wissen');
const intents = loadIntents();
const { tokenize, levenshtein, correctTypos } = require('../ki/tokenizer');
const NaiveBayes = require('../ki/naiveBayes');
const { Chatbot, calculate } = require('../ki/chatbot');

const bot = new Chatbot(intents);

test('Tokenizer: Kleinbuchstaben, Umlaute, Füllwörter und Endungen', () => {
  assert.deepStrictEqual(tokenize('Erzähl mir von den Projekten!'), ['erzaehl', 'projekt']);
});

test('Levenshtein-Distanz zählt die nötigen Änderungen', () => {
  assert.strictEqual(levenshtein('projekt', 'projekt'), 0);
  assert.strictEqual(levenshtein('projeckt', 'projekt'), 1);
  assert.strictEqual(levenshtein('katze', 'hund'), 5);
});

test('Tippfehler werden zum ähnlichsten bekannten Wort korrigiert', () => {
  const { tokens, corrections } = correctTypos(['cashflwo'], new Set(['cashflow', 'react']));
  assert.deepStrictEqual(tokens, ['cashflow']);
  assert.deepStrictEqual(corrections, [{ from: 'cashflwo', to: 'cashflow' }]);
});

test('Naive Bayes lernt aus Beispielen und gibt Wahrscheinlichkeiten zurück', () => {
  const model = new NaiveBayes();
  model.train(['hallo'], 'gruss');
  model.train(['tschuess'], 'abschied');

  const ranking = model.predict(['hallo']);
  assert.strictEqual(ranking[0].label, 'gruss');
  const sum = ranking.reduce((total, r) => total + r.probability, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9, 'Wahrscheinlichkeiten ergeben zusammen 100%');
});

test('Rechner versteht Zahlen, Wörter und Klammern', () => {
  assert.strictEqual(calculate('Was ist 12 * 7?'), 84);
  assert.strictEqual(calculate('100 geteilt durch 4'), 25);
  assert.strictEqual(calculate('(3 + 4) mal 2'), 14);
  assert.strictEqual(calculate('Erzähl mir von Modul 295'), null);
});

test('Bot erkennt typische Fragen', () => {
  assert.strictEqual(bot.reply('Hallo!').intent, 'begruessung');
  assert.strictEqual(bot.reply('Erzähl mir was über die Flutter App').intent, 'projekt_cashflow');
  assert.strictEqual(bot.reply('Bist du ChatGPT?').intent, 'chatgpt');
  assert.strictEqual(bot.reply('Wie funktionert deine KI').intent, 'wie_funktionierst_du'); // mit Tippfehler
});

test('Bot fragt nach, wenn er unsicher ist', () => {
  assert.strictEqual(bot.reply('Was ist die Hauptstadt von Frankreich?').intent, null);
  assert.strictEqual(bot.reply('asdf jklö').intent, null);
});

test('Bot lernt neue Antworten live dazu', () => {
  const learner = new Chatbot(intents);
  assert.strictEqual(learner.reply('Was ist dein Lieblingssport?').intent, null);

  learner.learn('Was ist dein Lieblingssport?', 'Volleyball natürlich!');
  const answer = learner.reply('Was ist dein Lieblingssport?');
  assert.strictEqual(answer.answer, 'Volleyball natürlich!');
});

test('Bot versteht Informatik-Fragen', () => {
  assert.strictEqual(bot.reply('Was ist eine REST API?').intent, 'rest');
  assert.strictEqual(bot.reply('Wie funktioniert Git?').intent, 'git');
  assert.strictEqual(bot.reply('Was ist Machine Learning?').intent, 'machine_learning');
});

test('Test-Set: mindestens 90% richtig und höchstens 3 falsche Antworten', () => {
  const testfragen = require('./testfragen.json');
  const results = testfragen.map((t) => ({ expected: t.erwartet, got: bot.reply(t.frage).intent }));
  const correct = results.filter((r) => r.got === r.expected).length;
  const wrong = results.filter((r) => r.got !== r.expected && r.got !== null).length;
  assert.ok(correct / results.length >= 0.9, `nur ${correct}/${results.length} richtig`);
  assert.ok(wrong <= 3, `${wrong} falsche Antworten`);
});

test('"Erzähl mehr" nutzt das letzte Thema als Kontext', () => {
  const answer = bot.reply('Erzähl mehr', 'projekt_cashflow');
  assert.strictEqual(answer.intent, 'projekt_cashflow');
  assert.match(answer.answer, /Zwei-Saldo-System/);
});

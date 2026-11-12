// Lädt das Wissen des Bots: alle JSON-Dateien im Ordner data/
// (smalltalk.json, nathaniel.json, informatik.json, allgemein.json, gelernt.json)
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const LEARNED_FILE = path.join(DATA_DIR, 'gelernt.json');

function loadIntents() {
  return fs
    .readdirSync(DATA_DIR)
    .filter((file) => file.endsWith('.json'))
    .flatMap((file) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8')));
}

// Neu Gelerntes dauerhaft speichern
function saveLearned(intent) {
  const learned = JSON.parse(fs.readFileSync(LEARNED_FILE, 'utf8'));
  learned.push(intent);
  fs.writeFileSync(LEARNED_FILE, JSON.stringify(learned, null, 2) + '\n');
}

module.exports = { loadIntents, saveLearned };

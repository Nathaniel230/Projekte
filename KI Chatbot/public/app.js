// Frontend: Nachrichten anzeigen, an den Server schicken, Details und "Beibringen" anbieten
const messagesEl = document.getElementById('messages');
const suggestionsEl = document.getElementById('suggestions');
const form = document.getElementById('chat-form');
const input = document.getElementById('chat-input');

let threshold = 0.5; // Sicherheitsschwelle, wird beim Start vom Server geladen
let lastIntent = null; // Kontext für "Erzähl mehr"
const history = []; // bisheriges Gespräch, für das Sprachmodell

// Kleines Hilfsmittel: Element mit Klasse und Text erstellen.
// Text immer über textContent setzen, nie innerHTML: so kann niemand HTML einschleusen.
function el(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

const scrollDown = () => (messagesEl.scrollTop = messagesEl.scrollHeight);

// ---------- Nachrichten ----------

function addUserMessage(text) {
  messagesEl.appendChild(el('div', 'message user', text));
  scrollDown();
}

// Neue Bot-Nachricht. Gibt das Element zurück, damit Text nachträglich ergänzt werden kann (Streaming).
function addBotMessage(text, response = null, question = null) {
  const message = el('div', 'message bot');
  message.appendChild(el('p', 'text', text));
  messagesEl.appendChild(message);
  if (response) addActions(message, response, question);
  scrollDown();
  return message;
}

// "Details" und evtl. "Antwort beibringen" unter einer Antwort anzeigen
function addActions(message, response, question) {
  if (response?.debug) {
    const actions = el('div', 'actions');
    const details = buildDetails(response);

    const detailsBtn = el('button', 'link', 'Details');
    detailsBtn.onclick = () => {
      details.hidden = !details.hidden;
      detailsBtn.textContent = details.hidden ? 'Details' : 'Details ausblenden';
    };
    actions.appendChild(detailsBtn);

    if (response.canLearn) {
      const learnBtn = el('button', 'link', 'Antwort beibringen');
      learnBtn.onclick = () => {
        learnBtn.remove();
        message.appendChild(buildLearnForm(question));
        scrollDown();
      };
      actions.appendChild(learnBtn);
    }

    message.appendChild(actions);
    message.appendChild(details);
  }
  scrollDown();
}

function showSuggestions(suggestions = []) {
  suggestionsEl.innerHTML = '';
  for (const text of suggestions) {
    const chip = el('button', 'chip', text);
    chip.onclick = () => sendMessage(text);
    suggestionsEl.appendChild(chip);
  }
}

// ---------- Details: wie hat die KI entschieden? ----------

function buildDetails(response) {
  const { tokens, unknown, corrections, knownShare, ranking } = response.debug;
  const box = el('div', 'details');
  box.hidden = true;

  // Wörter nach der Aufbereitung
  const words = el('div', 'row');
  words.appendChild(el('span', 'label', 'Wörter'));
  const tokenList = el('span', 'tokens');
  for (const token of tokens) {
    tokenList.appendChild(el('code', unknown.includes(token) ? 'unknown' : '', token));
  }
  if (tokens.length === 0) tokenList.textContent = '–';
  words.appendChild(tokenList);
  box.appendChild(words);

  for (const c of corrections) {
    const row = el('div', 'row');
    row.appendChild(el('span', 'label', 'Korrigiert'));
    row.appendChild(el('span', '', `${c.from} → ${c.to}`));
    box.appendChild(row);
  }

  // Die drei wahrscheinlichsten Themen
  for (const r of ranking) {
    const row = el('div', 'row');
    row.appendChild(el('span', 'label', r.intent));
    const bar = el('span', 'bar');
    const fill = el('span', 'fill');
    fill.style.width = `${Math.round(r.probability * 100)}%`;
    bar.appendChild(fill);
    row.appendChild(bar);
    row.appendChild(el('span', 'value', `${Math.round(r.probability * 100)}%`));
    box.appendChild(row);
  }

  // Sicherheit = Wahrscheinlichkeit × Anteil bekannter Wörter
  const percent = (n) => `${Math.round(n * 100)}%`;
  const best = ranking[0]?.probability ?? 0;
  let decision = `Unter ${percent(threshold)}, also lieber nachfragen.`;
  if (response.intent === 'sprachmodell') {
    decision = `Unter ${percent(threshold)}, darum hat das lokale Sprachmodell geantwortet.`;
  } else if (response.intent !== null) {
    decision = `Über der Schwelle von ${percent(threshold)}, also antwortet die eigene KI.`;
  }
  box.appendChild(
    el('p', 'decision', `Sicherheit ${percent(response.confidence)} = ${percent(best)} × ${percent(knownShare)} bekannte Wörter. ${decision}`)
  );
  box.appendChild(el('p', 'source', `Antwort von: ${response.source}`));
  return box;
}

// ---------- Beibringen ----------

function buildLearnForm(question) {
  const learnForm = el('form', 'learn');
  learnForm.appendChild(el('p', 'learn-question', `Was soll ich auf „${question}“ antworten?`));
  const answerInput = el('input');
  answerInput.placeholder = 'Antwort eingeben…';
  answerInput.maxLength = 1000;
  const saveBtn = el('button', '', 'Speichern');
  learnForm.append(answerInput, saveBtn);

  learnForm.onsubmit = async (e) => {
    e.preventDefault();
    if (!answerInput.value.trim()) return;
    saveBtn.disabled = true;

    const res = await fetch('/api/learn', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer: answerInput.value }),
    });
    const data = await res.json();
    learnForm.replaceWith(el('p', 'learned', res.ok ? 'Gelernt. Frag mich gleich nochmal!' : data.error));
    if (res.ok) updateModelInfo(data.stats);
  };

  setTimeout(() => answerInput.focus(), 0);
  return learnForm;
}

// ---------- Senden ----------

async function sendMessage(text) {
  if (!text.trim()) return;
  addUserMessage(text);
  showSuggestions();
  input.value = '';

  const typing = el('div', 'message bot typing');
  typing.append(el('span'), el('span'), el('span'));
  messagesEl.appendChild(typing);
  scrollDown();

  try {
    const [res] = await Promise.all([
      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, lastIntent, history: history.slice(-6) }),
      }),
      new Promise((resolve) => setTimeout(resolve, 350)), // kurz "tippen" lassen
    ]);

    let response;
    if (res.headers.get('Content-Type').includes('application/json')) {
      // Eigene KI: ganze Antwort auf einmal
      response = await res.json();
      typing.remove();
      addBotMessage(response.answer, response, text);
    } else {
      // Sprachmodell: Text kommt Stück für Stück und wird laufend angehängt
      response = JSON.parse(decodeURIComponent(res.headers.get('X-Meta')));
      response.answer = await readStream(res, typing);
      addActions(messagesEl.lastElementChild, response, text);
    }

    showSuggestions(response.suggestions);
    if (response.intent) lastIntent = response.intent;

    // Verlauf merken, damit das Sprachmodell den Zusammenhang kennt
    history.push({ role: 'user', content: text }, { role: 'assistant', content: response.answer });
  } catch {
    typing.remove();
    addBotMessage('Der Server ist nicht erreichbar. Läuft „npm start“?');
  }
}

// Liest eine gestreamte Antwort und zeigt jedes neue Stück sofort an
async function readStream(res, typing) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let textEl = null;
  let answer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    answer += decoder.decode(value, { stream: true });

    if (!textEl) {
      typing.remove(); // erstes Stück da -> "tippt..." ersetzen
      textEl = addBotMessage('').querySelector('.text');
    }
    textEl.textContent = answer;
    scrollDown();
  }
  return answer.trim();
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  sendMessage(input.value);
});

// ---------- Start ----------

function updateModelInfo({ intents, examples, threshold: t }) {
  threshold = t;
  document.getElementById('model-info').textContent =
    `Eigene KI mit ${examples} Trainingssätzen · lokales Sprachmodell für alles andere · alles offline`;
}

fetch('/api/stats')
  .then((res) => res.json())
  .then(updateModelInfo)
  .catch(() => {});

addBotMessage('Hallo, ich bin NathAI. Frag mich etwas über Nathaniel und seine Projekte, über Informatik oder einfach, wie ich funktioniere.');
showSuggestions(['Wer ist Nathaniel?', 'Zeig mir seine Projekte', 'Was ist eine API?', 'Wie funktionierst du?']);
input.focus();

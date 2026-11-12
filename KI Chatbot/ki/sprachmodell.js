// Schritt 4: Lokales Sprachmodell (über Ollama) für alles, was die eigene KI nicht kennt.
// Ollama läuft auf diesem PC (http://localhost:11434). Es werden keine Daten ins Internet geschickt.
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';
const MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:3b';
const KEEP_ALIVE = '30m'; // Modell 30 Minuten im Speicher halten -> schnelle Antworten

// Anweisungen an das Sprachmodell. Das Wissen über Nathaniel kommt aus data/nathaniel.json,
// damit das Modell keine falschen Fakten über ihn erfindet.
function buildSystemPrompt(intents) {
  const facts = intents
    .filter((intent) => intent.tag === 'ueber_nathaniel' || intent.tag === 'skills' || intent.tag.startsWith('projekt'))
    .map((intent) => `- ${[...intent.responses, intent.more].filter(Boolean).join(' ')}`)
    .join('\n');

  return `Du bist NathAI, ein freundlicher Chat-Assistent auf der Portfolio-Webseite von Nathaniel.
Antworte immer auf Deutsch (Schweizer Rechtschreibung, also "ss" statt "ß"), locker und kurz: 1 bis 4 Sätze.
Du kannst über alles reden. Wenn du dir bei einer Antwort nicht sicher bist, sag das ehrlich.
Wenn es um Nathaniel geht, nutze NUR diese Fakten und erfinde nichts dazu:
${facts}
Wenn du etwas über Nathaniel nicht weisst (z.B. Alter, Wohnort, Hobbys), sag ehrlich, dass du es nicht weisst.`;
}

// Liefert die Antwort Stück für Stück (Streaming), damit der Text sofort erscheint.
// "async function*" ist ein Generator: Mit "yield" wird jedes Textstück einzeln zurückgegeben.
// history = die letzten Nachrichten [{ role: 'user' | 'assistant', content: '...' }]
async function* streamLanguageModel(message, history, intents) {
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      stream: true,
      keep_alive: KEEP_ALIVE,
      options: { temperature: 0.3, num_predict: 250 }, // wenig "Kreativität", kurze Antworten
      messages: [
        { role: 'system', content: buildSystemPrompt(intents) },
        ...history.slice(-6),
        { role: 'user', content: message },
      ],
    }),
    signal: AbortSignal.timeout(90000), // nach 90 Sekunden aufgeben
  });
  if (!response.ok) throw new Error(`Ollama antwortet mit ${response.status}`);

  // Ollama schickt pro Zeile ein JSON-Objekt mit einem Textstück: {"message":{"content":"Hal"}}
  const decoder = new TextDecoder();
  let buffer = '';
  for await (const chunk of response.body) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop(); // letzte Zeile ist evtl. noch unvollständig
    for (const line of lines) {
      if (line.trim()) yield JSON.parse(line).message?.content ?? '';
    }
  }
}

// Beim Serverstart das Modell laden und den Systemtext einmal "lesen" lassen.
// Ollama merkt sich diesen Teil, danach kommt das erste Wort in unter einer Sekunde.
async function warmUp(intents) {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: 'POST',
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        keep_alive: KEEP_ALIVE,
        options: { num_predict: 1 },
        messages: [
          { role: 'system', content: buildSystemPrompt(intents) },
          { role: 'user', content: 'Hallo' },
        ],
      }),
    });
    return response.ok;
  } catch {
    return false; // Ollama läuft nicht
  }
}

module.exports = { streamLanguageModel, warmUp, MODEL };

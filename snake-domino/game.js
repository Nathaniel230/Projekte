// ===================== Einstellungen =====================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const FELD_GROESSE = 20; // Spielfeld: 20 x 20 Zellen
const TICK_MS = 100; // alle 100 ms bewegt sich die Schlange einen Schritt
const SUPER_CHANCE = 1 / 6; // Wahrscheinlichkeit für eine Superphase nach jedem Futter
const SUPER_DAUER = 10; // Superphase dauert 10 Sekunden

// HTML-Elemente einmal suchen und merken
const anzeige = {
  punkte: document.querySelector(".punkte"),
  leben: document.querySelector(".leben"),
  superPhase: document.querySelector(".superPhase"),
  nachricht: document.querySelector(".nachrichten"),
  eingabe: document.querySelector(".spielerEingabe"),
  name: document.querySelector(".spielerEingabeName"),
  senden: document.querySelector(".spielerEingabeSenden"),
  bestenliste: document.querySelector(".leaderboard"),
};

// ===================== Spielzustand =====================

let zellenGroesse;
let schlange; // Liste von Feldern, schlange[0] ist der Kopf
let richtung; // aktuelle Bewegung, z.B. { x: 1, y: 0 } = nach rechts
let naechsteRichtung; // gewünschte Richtung, wird beim nächsten Schritt übernommen
let futter;
let spezialFutter; // blaues Futter: macht die Schlange langsamer
let hindernisse;
let punkte;
let leben;
let futterGegessen;
let bisSpezialFutter; // so viele Futter noch, bis blaues Futter erscheint
let extraLebenFutter; // ist das aktuelle Futter ein Extra-Leben (pink)?
let futterStaerke; // 1 normal, 5 oder 10 während der Superphase
let wachsen; // so viele Schritte wächst die Schlange noch
let langsam; // langsamer Modus nach blauem Futter
let tickZaehler;
let superPhase; // verbleibende Sekunden
let superTimer;
let pausiert;
let wartetNachCrash;
let verloren;
let startZeit;

// ===================== Bestenliste =====================

class Bestenliste {
  constructor() {
    try {
      this.daten = JSON.parse(localStorage.getItem("spielerScores")) ?? [];
    } catch {
      this.daten = [];
    }
  }

  // Sortiert nach Punkten, bei Gleichstand gewinnt die kürzere Zeit
  hinzufuegen(name, punkte, dauer) {
    this.daten.push({ name, punkte, dauer });
    this.daten.sort((a, b) => b.punkte - a.punkte || a.dauer - b.dauer);
    try {
      localStorage.setItem("spielerScores", JSON.stringify(this.daten));
    } catch {
      // Speichern nicht möglich (z.B. privater Modus) -> nur für diese Sitzung
    }
  }

  anzeigen() {
    anzeige.bestenliste.innerHTML = "";
    anzeige.bestenliste.classList.toggle("versteckt", this.daten.length === 0);

    // Nur die besten 10 anzeigen
    this.daten.slice(0, 10).forEach((eintrag, platz) => {
      const zeile = document.createElement("p");
      const minuten = Math.floor(eintrag.dauer / 60);
      const sekunden = eintrag.dauer % 60;
      zeile.textContent = `${platz + 1}. ${eintrag.name} – ${eintrag.punkte} Punkte – ${minuten}m ${sekunden}s`;
      anzeige.bestenliste.append(zeile);
    });
  }
}

const bestenliste = new Bestenliste();

// ===================== Start =====================

function spielStarten() {
  schlange = [{ x: 10, y: 10 }];
  richtung = { x: 0, y: 0 };
  naechsteRichtung = { x: 0, y: 0 };
  hindernisse = [];
  spezialFutter = null;
  futter = zufaelligePosition();
  punkte = 0;
  leben = 1;
  futterGegessen = 0;
  bisSpezialFutter = zufallZwischen(3, 6);
  extraLebenFutter = false;
  futterStaerke = 1;
  wachsen = 0;
  langsam = false;
  tickZaehler = 0;
  pausiert = false;
  wartetNachCrash = false;
  verloren = false;
  startZeit = null;
  superPhaseBeenden();

  anzeige.eingabe.classList.add("versteckt");
  nachrichtZeigen("PFEILTASTE ZUM STARTEN");
  anzeigeAktualisieren();
  bestenliste.anzeigen();
  zeichnen();
}

function zufallZwischen(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

// Freies Feld, nicht zu nah am Kopf (sonst wäre es zu einfach oder unfair)
function zufaelligePosition() {
  const kopf = schlange[0];
  const istBelegt = (pos) =>
    schlange.some((teil) => gleich(teil, pos)) ||
    hindernisse.some((h) => gleich(h, pos)) ||
    (futter && gleich(futter, pos)) ||
    (spezialFutter && gleich(spezialFutter, pos));

  let pos;
  do {
    pos = { x: zufallZwischen(0, FELD_GROESSE - 1), y: zufallZwischen(0, FELD_GROESSE - 1) };
  } while (istBelegt(pos) || (Math.abs(pos.x - kopf.x) <= 5 && Math.abs(pos.y - kopf.y) <= 5));
  return pos;
}

const gleich = (a, b) => a.x === b.x && a.y === b.y;

// ===================== Anzeige =====================

function anzeigeAktualisieren() {
  anzeige.punkte.textContent = `Punkte: ${punkte}`;
  anzeige.leben.textContent = `Leben: ${leben}`;
  anzeige.superPhase.textContent = `Superphase: ${superPhase}s übrig.`;
  anzeige.superPhase.classList.toggle("verstecktSuperPhase", superPhase === 0);
}

function nachrichtZeigen(text) {
  anzeige.nachricht.textContent = text;
  anzeige.nachricht.classList.remove("versteckt");
}

function nachrichtVerstecken() {
  anzeige.nachricht.classList.add("versteckt");
}

// ===================== Superphase =====================

// Für die nächsten 10 Sekunden ist das Futter 5 oder 10 Punkte wert
function superPhaseStarten() {
  superPhase = SUPER_DAUER;
  futterStaerke = Math.random() < 0.5 ? 5 : 10;
  clearInterval(superTimer);
  superTimer = setInterval(() => {
    if (pausiert) return; // Während der Pause läuft die Zeit nicht ab
    superPhase--;
    if (superPhase <= 0) superPhaseBeenden();
    anzeigeAktualisieren();
  }, 1000);
}

function superPhaseBeenden() {
  clearInterval(superTimer);
  superPhase = 0;
  futterStaerke = 1;
}

// ===================== Spiellogik (ein Schritt) =====================

function schritt() {
  if (verloren || pausiert) return;

  richtung = naechsteRichtung; // gewünschte Richtung erst jetzt übernehmen
  if (richtung.x === 0 && richtung.y === 0) return; // Spiel hat noch nicht begonnen

  const kopf = { x: schlange[0].x + richtung.x, y: schlange[0].y + richtung.y };
  const ausserhalb = kopf.x < 0 || kopf.x >= FELD_GROESSE || kopf.y < 0 || kopf.y >= FELD_GROESSE;
  const hindernis = hindernisse.find((h) => gleich(h, kopf));

  if (ausserhalb || hindernis || schlange.some((teil) => gleich(teil, kopf))) {
    crash(hindernis);
    return;
  }

  schlange.unshift(kopf); // Kopf einen Schritt nach vorne

  if (gleich(kopf, futter)) {
    futterEssen();
  } else if (spezialFutter && gleich(kopf, spezialFutter)) {
    spezialFutter = null;
    wachsen++;
    langsam = true; // bis zum nächsten normalen Futter
  }

  // Wächst die Schlange nicht, wird das letzte Teil entfernt -> sie bewegt sich
  if (wachsen > 0) {
    wachsen--;
  } else {
    schlange.pop();
  }

  anzeigeAktualisieren();
  zeichnen();
}

function futterEssen() {
  futterGegessen++;
  punkte += futterStaerke;
  wachsen += futterStaerke; // wächst um so viele Teile, wie das Futter Punkte wert war
  if (extraLebenFutter) leben++;
  langsam = false;
  superPhaseBeenden();

  futter = zufaelligePosition();

  // Alle 3 Futter kommt ein Hindernis dazu
  if (futterGegessen % 3 === 0) hindernisse.push(zufaelligePosition());

  // Blaues Spezialfutter nach 3 bis 6 normalen Futtern
  bisSpezialFutter--;
  if (!spezialFutter && bisSpezialFutter <= 0) {
    spezialFutter = zufaelligePosition();
    bisSpezialFutter = zufallZwischen(3, 6);
  }

  if (Math.random() < SUPER_CHANCE) superPhaseStarten();

  // Manchmal ist das nächste Futter ein Extra-Leben
  extraLebenFutter = futterGegessen % zufallZwischen(5, 10) === 0;
}

function crash(hindernis) {
  // Ein getroffenes Hindernis verschwindet
  if (hindernis) hindernisse = hindernisse.filter((h) => h !== hindernis);

  if (leben > 1) {
    // Ein Leben weniger, Schlange wird 5 Teile kürzer (mindestens 1 Teil bleibt)
    leben--;
    schlange = schlange.slice(0, Math.max(1, schlange.length - 5));
    richtung = naechsteRichtung = { x: 0, y: 0 };
    pausiert = true;
    wartetNachCrash = true;
    nachrichtZeigen("DRÜCKE EINE TASTE ZUM WEITERSPIELEN");
  } else {
    verloren = true;
    superPhaseBeenden();
    nachrichtZeigen("GAME OVER");
    anzeige.eingabe.classList.remove("versteckt");
    anzeige.name.focus();
  }

  anzeigeAktualisieren();
  zeichnen();
}

// ===================== Zeichnen =====================

function feldMalen(pos, farbe) {
  ctx.fillStyle = farbe;
  ctx.fillRect(pos.x * zellenGroesse, pos.y * zellenGroesse, zellenGroesse, zellenGroesse);
}

function zeichnen() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (spezialFutter) feldMalen(spezialFutter, "blue");

  let futterFarbe = "red";
  if (futterStaerke === 5) futterFarbe = "yellow";
  if (futterStaerke === 10) futterFarbe = "white";
  if (extraLebenFutter) futterFarbe = "pink";
  feldMalen(futter, futterFarbe);

  // Hindernisse: braunes Feld mit einem X
  for (const h of hindernisse) {
    feldMalen(h, "brown");
    const x = h.x * zellenGroesse;
    const y = h.y * zellenGroesse;
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + zellenGroesse, y + zellenGroesse);
    ctx.moveTo(x + zellenGroesse, y);
    ctx.lineTo(x, y + zellenGroesse);
    ctx.stroke();
  }

  // Farbe der Schlange zeigt ihren Zustand
  let schlangenFarbe = "lime";
  if (langsam) schlangenFarbe = "orange";
  if (superPhase) schlangenFarbe = "cyan";
  if (superPhase && langsam) schlangenFarbe = "magenta";
  for (const teil of schlange) feldMalen(teil, schlangenFarbe);
}

function spielfeldAnpassen() {
  const seite = Math.floor(Math.min(window.innerWidth, window.innerHeight) * 0.9);
  canvas.width = canvas.height = seite;
  zellenGroesse = seite / FELD_GROESSE;
  zeichnen();
}

// ===================== Steuerung =====================

// Gilt für Tastatur und Handy-Knöpfe.
// Verglichen wird mit der Richtung des letzten Schritts: So kann man auch mit zwei
// schnellen Tastendrücken nicht rückwärts in sich selbst fahren.
function richtungWaehlen(x, y) {
  if (verloren || pausiert) return;
  const rueckwaerts = x === -richtung.x && y === -richtung.y && schlange.length > 1;
  if (rueckwaerts) return;

  naechsteRichtung = { x, y };
  if (!startZeit) {
    startZeit = Date.now();
    nachrichtVerstecken();
  }
}

const RICHTUNGEN = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  "↑": [0, -1],
  "↓": [0, 1],
  "←": [-1, 0],
  "→": [1, 0],
};

document.addEventListener("keydown", (event) => {
  if (verloren) return;

  if (wartetNachCrash) {
    wartetNachCrash = false;
    pausiert = false;
    nachrichtVerstecken();
    return;
  }

  if (event.key === "Escape" && startZeit) {
    pausiert = !pausiert;
    pausiert ? nachrichtZeigen("PAUSIERT") : nachrichtVerstecken();
    return;
  }

  if (RICHTUNGEN[event.key]) {
    event.preventDefault(); // Seite nicht scrollen
    richtungWaehlen(...RICHTUNGEN[event.key]);
  }
});

document.querySelectorAll(".handyKnopf").forEach((knopf) => {
  knopf.addEventListener("click", () => {
    if (wartetNachCrash) {
      wartetNachCrash = false;
      pausiert = false;
      nachrichtVerstecken();
    }
    richtungWaehlen(...RICHTUNGEN[knopf.textContent]);
  });
});

// Name eintragen (Button oder Enter) und neu starten
function ergebnisSpeichern() {
  const name = anzeige.name.value.trim() || "Anonym";
  const dauer = Math.floor((Date.now() - startZeit) / 1000);
  bestenliste.hinzufuegen(name, punkte, dauer);
  anzeige.name.value = "";
  spielStarten();
}

anzeige.senden.addEventListener("click", ergebnisSpeichern);
anzeige.name.addEventListener("keydown", (event) => {
  if (event.key === "Enter") ergebnisSpeichern();
});

window.addEventListener("resize", spielfeldAnpassen);

// ===================== Los geht's =====================

spielStarten();
spielfeldAnpassen();

// Spielschleife: im langsamen Modus nur jeden zweiten Tick einen Schritt
setInterval(() => {
  tickZaehler++;
  if (!langsam || tickZaehler % 2 === 0) schritt();
}, TICK_MS);

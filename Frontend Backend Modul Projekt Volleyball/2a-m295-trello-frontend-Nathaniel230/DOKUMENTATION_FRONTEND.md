# M295 Trello Frontend - Dokumentation

## 📋 Überblick

Single-Page-Application (SPA) mit Vanilla JavaScript für Volleyball-Team-Management. Keine Frameworks - reine Web-Standards.

**Kernfunktionen:**
- SPA mit Hash-basiertem Routing
- JWT Authentifizierung (sessionStorage)
- Team & Spieler Management (CRUD)
- Matchbericht-System
- Responsive CSS Grid Design
- Parcel Bundler

---

## 📁 Struktur

```
src/
  ├── controller.js      # Routing & Event-Handling
  ├── model.js           # API Calls mit JWT Token
  ├── auth.js            # Login/Signup/Logout
  └── views/             # View-Komponenten (HTML erzeugen)
```

---

## 🎯 Hauptkomponenten

### auth.js - Authentifizierung
```javascript
// Token in sessionStorage speichern
sessionStorage.setItem('jwt', data.token);

// Token bei API-Calls automatisch mitschicken
Authorization: Bearer <token>
```

### model.js - API Integration
```javascript
const fetchData = async (url, options = {}) => {
    const token = sessionStorage.getItem('jwt');
    // ... Token zu Headers hinzufügen
    return fetch(url, { ...options, headers });
};

// API-Funktionen
getListByName(name)
getCardsFromList(listId)
createCard(listId, name, desc)
updateCard(cardId, name, desc)
deleteCard(cardId)
getMatchberichte()
createMatchbericht(titel, inhalt)
```

### controller.js - Routing
```javascript
const renderRoute = async () => {
    const hash = window.location.hash.replace('#', '') || 'home';
    
    if (hash === 'home') new HomeView().render(model.getMatchberichte());
    else if (hash === 'herren' || hash === 'damen') new TeamsOverviewView().render(hash, selectTeam);
    else if (hash === 'matchberichte') await showMatchberichte();
    // ... weitere Routes
}

window.addEventListener('hashchange', renderRoute);
```

### Views - UI Komponenten

**NavbarView.js** - Navigation
**HomeView.js** - Startseite
**LoginView.js / SignupView.js** - Login- und Registrierungsformular
**TeamsOverviewView.js** - Auswahl Herren/Damen-Team
**CardGridView.js** - Spieler-Grid mit Pagination
**PlayerOverlayView.js** - Ein Overlay für Spieler erstellen und bearbeiten/löschen
**MatchberichteView.js / MatchberichtDetailView.js** - Matchberichte
**InfoPagesView.js** - Statische Seiten Verein und Kontakt

---

## 🎨 CSS Responsive Design

```css
.card-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
}

@media (max-width: 768px) {
    grid-template-columns: 1fr;
}
```

---

## 🔄 Wichtige Workflows

**Spieler erstellen:**
1. "Spieler erstellen" klicken
2. Overlay öffnen
3. Name & Beschreibung eingeben
4. createCard() API aufrufen
5. Spieler neu vom Server laden
6. Grid aktualisieren

**Spieler bearbeiten:**
1. Spieler-Karte klicken
2. Overlay öffnen
3. Daten ändern
4. updateCard() API aufrufen
5. Liste neu laden & rendern

**Team-Wechsel:**
1. Hash ändert sich zu #herren oder #damen
2. renderRoute() wird getriggert
3. getListByName("Herren1") lädt Liste
4. getCardsFromList() holt Spieler
5. CardGridView rendert mit Pagination

---

## 🚀 Development

```bash
npm install
npm start          # Parcel Dev Server (localhost:1234)
                   # Backend muss auf Port 3000 laufen!

npm run build      # Production Build → dist/
```

---

## 📚 Tech Stack

- **Vanilla JavaScript** - Keine Frameworks!
- **Parcel** - Bundler mit Hot Module Replacement
- **CSS Grid** - Responsive Layout
- **sessionStorage** - JWT Token Storage
- **Fetch API** - HTTP Requests

---

**Bearbeitet von:** Nathaniel | **Projekt:** M295 Trello

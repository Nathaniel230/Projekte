# M295 Trello Backend - Dokumentation

## 📋 Überblick

REST-API für Volleyball-Team-Management mit Express.js, MongoDB & JWT-Authentifizierung.

**Kernfunktionen:**
- JWT Login/Signup
- CRUD für Teams (Lists), Spieler (Cards), Matchberichte
- Query Features (Filter, Sort, Pagination)
- MongoDB Persistierung

---

## 📁 Dateistruktur

```
models/       → User, List, Card, Matchbericht Schemas
controllers/  → Business Logic
routes/       → API Route Definitionen
utils/        → APIFeatures (Filter/Sort/Paginate), catchAsync
```

---

## 🔑 Wichtigste Komponenten

### Models
- **User:** email, password (bcrypt)
- **List:** name (z.B. "Herren1", "Damen2")
- **Card:** name, desc, listId (Reference)
- **Matchbericht:** titel, inhalt (API gibt sie als title/content zurück)

---

## 🔌 API Endpoints

### User - Authentifizierung
- `POST /api/v1/users/signup` - Registrieren
- `POST /api/v1/users/login` - Anmelden → JWT Token
- `GET /api/v1/users` - Alle User (mit Auth)

**Login Response:**
```json
{
  "status": "success",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "data": { "userId": "...", "email": "user@example.com" }
}
```

### List - Teams
- `GET /api/v1/lists` - Alle Teams (mit Auth)
- `GET /api/v1/lists/:id/cards` - Spieler einer Liste (mit Auth)

### Card - Spieler
Alle Card-Routen brauchen ein gültiges Token.

- `GET /api/v1/cards` - Alle Spieler
- `POST /api/v1/cards` - Spieler erstellen
- `PUT /api/v1/cards/:id` - Spieler bearbeiten
- `DELETE /api/v1/cards/:id` - Spieler löschen
- `GET /api/v1/cards/stats` - Statistik pro Liste

**Create Card:**
```json
POST /api/v1/cards
{
  "name": "Max Müller",
  "desc": "Aussenangreifer",
  "listId": "507f1f77bcf86cd799439011"
}
```

### Matchbericht
- `GET /api/v1/matchberichte` - Alle Berichte
- `POST /api/v1/matchberichte` - Neuer Bericht

---

## 📋 Query Features (APIFeatures.js)

```
?name=Herren1          // Filtern
?sort=-createdAt,name  // Sortieren
?fields=name,desc      // Nur Felder
?page=2&limit=10       // Pagination
```

Beispiel: `GET /api/v1/cards?limit=5&page=1&sort=-name`

---

## 🔐 JWT Authentifizierung

**Flow:**
1. `POST /api/v1/users/login` → JWT Token erhalten
2. Token in `Authorization: Bearer <token>` Header mitschicken
3. Middleware `protect` prüft das Token (fehlt/ungültig → 401)
4. Request wird verarbeitet, Fehler landen im zentralen Error-Handler in `app.js`

**Passwort-Sicherheit:**
- Wird mit bcrypt gehashed (Kosten 12)
- `select: false` → nicht automatisch abgerufen
- Vergleich mit `bcrypt.compare()`

---

## 💾 MongoDB Collections

```javascript
users       { email, password (hash) }
lists       { name ("Herren1", "Damen2", ...) }
cards       { name, desc, listId (ref) }
matchberichte { titel, inhalt }
```

**Connection in config.env:**
```
DATABASE=mongodb://127.0.0.1:27017/trello   # lokale MongoDB
JWT_SECRET=my-secret
JWT_EXPIRES_IN=90d
```

---

## 🚀 Start

```bash
npm install
npm run seed     # Demo-Daten laden (Login: demo@vbc.ch / demo123)
npm run dev      # nodemon, Port 3000
```

---

## 💡 Code-Snippets

**Spieler erstellen:**
```javascript
const newCard = await Card.create({
    name: "Lisa Schmidt",
    desc: "Zuspielerin",
    listId: "507f1f77bcf86cd799439011"
});
res.status(201).json({ status: 'success', data: newCard });
```

**Liste mit Spielern:**
```javascript
GET /api/v1/lists/:id/cards
// → Array mit allen Spielern der Liste
```

**Statistik:**
```javascript
GET /api/v1/cards/stats
// Aggregation: Zähle Spieler pro Liste
```

---

## 📚 Key Dependencies

- **express** - REST Framework
- **mongoose** - MongoDB ODM
- **jsonwebtoken** - JWT
- **bcryptjs** - Passwort Hashing
- **cors** - Cross-Origin Requests
- **morgan** - Request Logging

---

**Bearbeitet von:** Nathaniel | **Projekt:** M295 Trello

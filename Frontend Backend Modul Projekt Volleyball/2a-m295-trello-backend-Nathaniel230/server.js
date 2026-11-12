const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });

const mongoose = require('mongoose');
const app = require('./app');

// Verbindung zur Datenbank (bei Atlas wird <PASSWORD> ersetzt)
const DB = process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD);

mongoose
    .connect(DB, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('Erfolgreich mit MongoDB verbunden'))
    .catch((err) => console.error('Verbindung zu MongoDB fehlgeschlagen:', err.message));

// Server starten
const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`Server läuft auf http://localhost:${port}`);
});

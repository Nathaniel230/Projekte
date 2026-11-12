// Füllt die Datenbank mit Demo-Daten: npm run seed
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const List = require('./models/listModel');
const Card = require('./models/cardModel');
const User = require('./models/userModel');
const Matchbericht = require('./models/matchberichtModel');

dotenv.config({ path: './config.env' });

const DEMO_USER = { email: 'demo@vbc.ch', password: 'demo123' };

const PLAYERS = {
    Herren1: [
        { name: 'Luca Meier', desc: 'Zuspieler' },
        { name: 'Jonas Keller', desc: 'Aussenangreifer' },
        { name: 'Marco Brunner', desc: 'Mittelblocker' },
        { name: 'Simon Huber', desc: 'Libero' }
    ],
    Herren2: [
        { name: 'David Frei', desc: 'Diagonal' },
        { name: 'Nico Baumann', desc: 'Aussenangreifer' }
    ],
    Damen1: [
        { name: 'Lea Schmid', desc: 'Zuspielerin' },
        { name: 'Sara Widmer', desc: 'Mittelblockerin' },
        { name: 'Nina Fischer', desc: 'Libera' }
    ],
    Damen2: [
        { name: 'Mia Graf', desc: 'Aussenangreiferin' },
        { name: 'Laura Weber', desc: 'Diagonal' }
    ]
};

const MATCHBERICHTE = [
    { titel: 'Herren 1 gewinnt 3:1 gegen Sargans', inhalt: 'Nach einem verlorenen ersten Satz drehte das Team das Spiel und gewann verdient.' },
    { titel: 'Damen 1 mit klarem Heimsieg', inhalt: 'Vor vollen Rängen gewannen die Damen 1 deutlich mit 3:0.' },
    { titel: 'Saisonstart der Damen 2', inhalt: 'Knappe 2:3-Niederlage zum Auftakt, aber viele positive Ansätze.' }
];

const seedDatabase = async () => {
    try {
        const DB = process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD);
        await mongoose.connect(DB, { useNewUrlParser: true, useUnifiedTopology: true });
        console.log('Mit MongoDB verbunden...');

        // Alte Daten löschen
        await Promise.all([List.deleteMany(), Card.deleteMany(), User.deleteMany(), Matchbericht.deleteMany()]);

        // Teams (Listen) und ihre Spieler (Karten) anlegen
        for (const [teamName, players] of Object.entries(PLAYERS)) {
            const list = await List.create({ name: teamName });
            await Card.insertMany(players.map((p) => ({ ...p, listId: list._id })));
            console.log(`  • ${teamName}: ${players.length} Spieler`);
        }

        await Matchbericht.insertMany(MATCHBERICHTE);
        await User.create(DEMO_USER); // create() statt insertMany(), damit das Passwort gehasht wird

        console.log(`Fertig! Login: ${DEMO_USER.email} / ${DEMO_USER.password}`);
        await mongoose.connection.close();
    } catch (err) {
        console.error('Fehler beim Seeden der Datenbank:', err.message);
        process.exit(1);
    }
};

seedDatabase();

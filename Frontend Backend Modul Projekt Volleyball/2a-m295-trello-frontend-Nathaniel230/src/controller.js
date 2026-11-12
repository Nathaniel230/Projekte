// Controller: entscheidet anhand der URL (#hash), welche Seite angezeigt wird
import * as model from './model.js';
import { isLoggedIn } from './auth.js';
import NavbarView from './views/NavbarView.js';
import HomeView from './views/HomeView.js';
import TeamsOverviewView from './views/TeamsOverviewView.js';
import MatchberichteView from './views/MatchberichteView.js';
import MatchberichtDetailView from './views/MatchberichtDetailView.js';
import { renderCardsPage } from './views/CardGridView.js';
import { openPlayerOverlay } from './views/PlayerOverlayView.js';
import { renderLoginForm } from './views/LoginView.js';
import { renderVerein, renderKontakt } from './views/InfoPagesView.js';

const PLAYERS_PER_PAGE = 3;

const showError = (err) => {
    document.getElementById('app').innerHTML = `<div class="error">${err.message}</div>`;
};

// ---------- Spieler eines Teams ----------

const showTeamPlayers = async (gender, teamNr) => {
    // z.B. "herren" + "1" -> "Herren1" (so heisst die Liste im Backend)
    const listName = gender.charAt(0).toUpperCase() + gender.slice(1) + teamNr;
    const app = document.getElementById('app');

    const list = await model.getListByName(listName);
    if (!list) {
        app.innerHTML = `<p>Keine Daten für ${listName} gefunden.</p>`;
        return;
    }

    const teamName = `${listName.slice(0, -1)} ${teamNr}`; // "Herren1" -> "Herren 1"
    app.innerHTML = `
        <div class="spieler-header-row">
            <h1 class="spieler-header-title">${teamName}</h1>
            <p id="spieler-anzahl" class="spieler-anzahl"></p>
            <input id="spieler-suche" class="spieler-suche" type="search" placeholder="Spieler suchen…">
        </div>
        <div id="spieler-grid"></div>
    `;

    let players = await model.getCardsFromList(list._id);
    let currentPage = 0;
    let searchTerm = '';

    // Nur Spieler anzeigen, deren Name oder Position den Suchbegriff enthält
    const visiblePlayers = () =>
        players.filter((p) => `${p.name} ${p.desc ?? ''}`.toLowerCase().includes(searchTerm));

    document.getElementById('spieler-suche').addEventListener('input', (e) => {
        searchTerm = e.target.value.trim().toLowerCase();
        showPage(0);
    });

    // Nach jeder Änderung die Spieler neu laden und die Seite neu zeichnen
    const reload = async () => {
        players = await model.getCardsFromList(list._id);
        showPage(currentPage);
    };

    const editPlayer = (player) => openPlayerOverlay({
        title: 'Spieler bearbeiten',
        player,
        onSave: async ({ name, desc }) => {
            await model.updateCard(player._id, name, desc);
            await reload();
        },
        onDelete: async () => {
            await model.deleteCard(player._id);
            await reload();
        }
    });

    const createPlayer = () => openPlayerOverlay({
        title: 'Spieler erstellen',
        onSave: async ({ name, desc }) => {
            await model.createCard(list._id, name, desc);
            await reload();
        }
    });

    const showPage = (page) => {
        const cards = visiblePlayers();
        document.getElementById('spieler-anzahl').textContent = searchTerm
            ? `${cards.length} von ${players.length} Spielern`
            : `${players.length} Spieler`;

        // Seite begrenzen, damit nach dem Löschen keine leere Seite kommt
        const lastPage = Math.max(0, Math.ceil(cards.length / PLAYERS_PER_PAGE) - 1);
        currentPage = Math.min(Math.max(0, page), lastPage);

        renderCardsPage({
            cards,
            page: currentPage,
            perPage: PLAYERS_PER_PAGE,
            onCardClick: editPlayer,
            onPageChange: showPage,
            onBack: () => new TeamsOverviewView().render(gender, selectTeam),
            onCreate: createPlayer
        });
    };

    showPage(0);
};

const selectTeam = (gender, teamNr) => showTeamPlayers(gender, teamNr).catch(showError);

// ---------- Matchberichte ----------

const showMatchberichte = async () => {
    const matchberichte = await model.getMatchberichte();
    new MatchberichteView().render(matchberichte, async (title, content) => {
        await model.createMatchbericht(title, content);
        showMatchberichte(); // Liste neu laden
    });
};

const showMatchbericht = async (id) => {
    const bericht = await model.getMatchberichtById(id);
    new MatchberichtDetailView().render(bericht);
};

// ---------- Router ----------

const renderRoute = async () => {
    const hash = window.location.hash.replace('#', '') || 'home';

    try {
        if (hash === 'home') {
            new HomeView().render(model.getMatchberichte());
        } else if (hash === 'herren' || hash === 'damen') {
            new TeamsOverviewView().render(hash, selectTeam);
        } else if (hash === 'matchberichte') {
            await showMatchberichte();
        } else if (hash.startsWith('matchbericht-')) {
            await showMatchbericht(hash.replace('matchbericht-', ''));
        } else if (hash === 'verein') {
            renderVerein();
        } else if (hash === 'kontakt') {
            renderKontakt();
        } else {
            document.getElementById('app').innerHTML = '<h1>Seite nicht gefunden</h1>';
        }
    } catch (err) {
        showError(err);
    }
};

// ---------- Start ----------

const start = () => {
    if (!isLoggedIn()) {
        renderLoginForm();
        return;
    }
    new NavbarView().render();
    renderRoute();
    window.addEventListener('hashchange', renderRoute);
};

start();

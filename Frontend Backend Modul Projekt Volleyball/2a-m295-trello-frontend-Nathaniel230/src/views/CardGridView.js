// Zeigt eine Seite mit Spieler-Karten und darunter die Buttons (Erstellen, Zurück, Blättern)
export const renderCardsPage = ({ cards, page, perPage, onCardClick, onPageChange, onBack, onCreate }) => {
    const grid = document.getElementById('spieler-grid');
    grid.className = 'spieler-grid spieler-grid-vertical';
    grid.innerHTML = '';

    const start = page * perPage;
    const end = start + perPage;

    // Pro Spieler eine Karte mit Name und Position (textContent: kein HTML aus der Datenbank)
    cards.slice(start, end).forEach((card) => {
        const div = document.createElement('div');
        div.className = 'spieler-card spieler-card-vertical';
        div.title = 'Klicken zum Bearbeiten';

        const name = document.createElement('span');
        name.className = 'spieler-name';
        name.textContent = card.name;

        const position = document.createElement('span');
        position.className = 'spieler-position';
        position.textContent = card.desc || 'Keine Position';

        div.append(name, position);
        div.onclick = () => onCardClick(card);
        grid.appendChild(div);
    });

    if (cards.length === 0) {
        grid.innerHTML = '<p class="spieler-leer">Keine Spieler gefunden.</p>';
    }

    // Button-Leiste unter dem Grid
    let pagination = document.getElementById('spieler-pagination');
    if (!pagination) {
        pagination = document.createElement('div');
        pagination.id = 'spieler-pagination';
        pagination.className = 'pagination';
        grid.parentElement.appendChild(pagination);
    }
    pagination.innerHTML = '';

    const addButton = (text, onClick, className = '') => {
        const btn = document.createElement('button');
        btn.textContent = text;
        btn.className = className;
        btn.onclick = onClick;
        pagination.appendChild(btn);
    };

    addButton('Spieler erstellen', onCreate, 'create-player-btn');
    addButton('Zurück zur Übersicht', onBack);
    if (page > 0) addButton('Vorherige Seite', () => onPageChange(page - 1));
    if (end < cards.length) addButton('Nächste Seite', () => onPageChange(page + 1));
};

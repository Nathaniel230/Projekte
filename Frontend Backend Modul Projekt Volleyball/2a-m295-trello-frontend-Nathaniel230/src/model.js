// Alle Aufrufe ans Backend (REST-API)
const BASE_URL = 'http://localhost:3000/api/v1';

// Schickt einen Request ans Backend und hängt das JWT-Token automatisch an
const fetchData = async (path, options = {}) => {
    const token = sessionStorage.getItem('jwt');

    const response = await fetch(`${BASE_URL}${path}`, {
        ...options,
        cache: 'no-store', // immer frische Daten vom Server
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
        }
    });

    // 204 (z.B. nach dem Löschen) hat keinen Inhalt
    if (response.status === 204) return {};

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || `Fehler ${response.status}`);
    return data;
};

// Teams (Listen)
export const getListByName = async (name) => {
    const result = await fetchData(`/lists?name=${encodeURIComponent(name)}`);
    return result.data[0];
};

// Spieler (Karten)
export const getCardsFromList = async (listId) => {
    return (await fetchData(`/lists/${listId}/cards`)).data;
};

export const createCard = async (listId, name, desc) => {
    const body = JSON.stringify({ listId, name, desc });
    return (await fetchData('/cards', { method: 'POST', body })).data;
};

export const updateCard = async (cardId, name, desc) => {
    const body = JSON.stringify({ name, desc });
    return (await fetchData(`/cards/${cardId}`, { method: 'PUT', body })).data;
};

export const deleteCard = (cardId) => {
    return fetchData(`/cards/${cardId}`, { method: 'DELETE' });
};

// Matchberichte
export const getMatchberichte = async () => {
    return (await fetchData('/matchberichte')).data.matchberichte;
};

export const getMatchberichtById = async (id) => {
    const bericht = (await getMatchberichte()).find((b) => b.id === id);
    if (!bericht) throw new Error('Matchbericht nicht gefunden');
    return bericht;
};

export const createMatchbericht = (titel, inhalt) => {
    const body = JSON.stringify({ titel, inhalt });
    return fetchData('/matchberichte', { method: 'POST', body });
};

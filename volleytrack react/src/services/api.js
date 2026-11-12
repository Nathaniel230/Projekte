const BASE_URL = 'https://v1.volleyball.api-sports.io';
const CACHE_HOURS = 24;

// Antworten einen Tag im localStorage speichern.
// Der Gratis-Plan erlaubt nur 100 Anfragen pro Tag, so verbraucht ein erneuter Besuch keine.
function readCache(endpoint) {
  try {
    const cached = JSON.parse(localStorage.getItem(endpoint));
    if (cached && Date.now() - cached.time < CACHE_HOURS * 60 * 60 * 1000) return cached.data;
  } catch {
    // kaputter oder blockierter Speicher -> einfach neu laden
  }
  return null;
}

function writeCache(endpoint, data) {
  try {
    localStorage.setItem(endpoint, JSON.stringify({ time: Date.now(), data }));
  } catch {
    // Speicher voll oder blockiert -> ohne Cache weitermachen
  }
}

const apiFetch = async (endpoint) => {
  const cached = readCache(endpoint);
  if (cached) return cached;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'x-apisports-key': import.meta.env.VITE_API_KEY },
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`);

  const data = await res.json();
  if (data.errors && Object.keys(data.errors).length > 0) {
    // Tageslimit erreicht (Gratis-Plan: 100 Anfragen pro Tag, Reset um Mitternacht UTC)
    if (data.errors.requests) throw new Error('Daily API limit reached (100 requests). Try again tomorrow.');
    const msg = Object.values(data.errors).join(', ');
    throw new Error(`API returned errors: ${msg}`);
  }

  writeCache(endpoint, data.response);
  return data.response;
};

export const fetchCountries = () => apiFetch('/countries');

export const fetchLeagues = (country) =>
  apiFetch(`/leagues?country=${encodeURIComponent(country)}`);

export const fetchTeams = (leagueId, season) =>
  apiFetch(`/teams?league=${leagueId}&season=${season}`);

// Volleyball API has no next/last params — fetch all games and filter by status
export const fetchGames = (leagueId, season) =>
  apiFetch(`/games?league=${leagueId}&season=${season}`);

export const fetchStandings = (leagueId, season) =>
  apiFetch(`/standings?league=${leagueId}&season=${season}`);

export const fetchTeamStats = (teamId, leagueId, season) =>
  apiFetch(`/teams/statistics?league=${leagueId}&season=${season}&team=${teamId}`);

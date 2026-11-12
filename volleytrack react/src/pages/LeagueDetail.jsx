import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchTeams, fetchGames, fetchStandings } from '../services/api';
import Breadcrumb from '../components/Breadcrumb';
import TeamModal from '../components/TeamModal';
import GameCard from '../components/GameCard';

// Der Gratis-Plan der API liefert nur diese Saisons
const SEASONS = [2024, 2023, 2022];

function LeagueDetail() {
  const { leagueId, country, leagueName, season } = useParams();
  const navigate = useNavigate();
  const decodedCountry = decodeURIComponent(country);
  const decodedLeague = decodeURIComponent(leagueName);

  const [teams, setTeams] = useState([]);
  const [games, setGames] = useState([]);
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchTeams(leagueId, season),
      fetchGames(leagueId, season),
      fetchStandings(leagueId, season),
    ])
      .then(([teamsData, gamesData, standingsData]) => {
        if (cancelled) return;
        setTeams(teamsData || []);
        setGames(gamesData || []);
        // Die API liefert pro Phase eine eigene Tabelle (z.B. Regular Season, Playoffs).
        // Wir zeigen nur die erste (Regular Season), sonst wäre jedes Team doppelt drin.
        setStandings(Array.isArray(standingsData?.[0]) ? standingsData[0] : standingsData || []);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [leagueId, season, retryCount]);

  const now = new Date();
  const upcoming = games
    .filter((g) => g.status?.short === 'NS' && new Date(g.date) > now)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 6);
  const lastGames = games
    .filter((g) => g.status?.short === 'FT')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, upcoming.length > 0 ? 6 : 10); // ohne kommende Spiele mehr Resultate zeigen

  // Neu laden: Ladeanzeige an, dann lädt der useEffect die Daten
  const reload = () => {
    setLoading(true);
    setError(null);
  };

  const changeSeason = (newSeason) => {
    reload();
    navigate(`/league/${leagueId}/${country}/${leagueName}/${newSeason}`);
  };

  const handleRetry = () => {
    reload();
    setRetryCount((c) => c + 1);
  };

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: decodedCountry, path: `/leagues/${country}` },
    { label: decodedLeague },
  ];

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner" />
        <p>Loading league data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error">Failed to load data: {error}</p>
        <button className="btn-retry" onClick={handleRetry}>Try again</button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Breadcrumb items={breadcrumbs} />

      <div className="detail-header">
        <h1 className="detail-league-name">{decodedLeague}</h1>
        <select
          className="season-select"
          value={season}
          onChange={(e) => changeSeason(e.target.value)}
          aria-label="Season"
        >
          {SEASONS.map((s) => (
            <option key={s} value={s}>Season {s}/{String(s + 1).slice(2)}</option>
          ))}
        </select>
      </div>

      <div className="detail-grid">

        {/* Teams */}
        <div className="card">
          <h3 className="card-title">Teams <span className="card-subtitle">Click for statistics</span></h3>
          <div className="teams-list">
            {teams.length === 0 ? (
              <p className="no-data">No teams found</p>
            ) : (
              teams.map((t) => (
                <button
                  key={t.id}
                  className="team-item clickable"
                  onClick={() => setSelectedTeam(t)}
                  aria-label={`View stats for ${t.name}`}
                >
                  {t.logo && <img src={t.logo} alt="" className="team-logo" />}
                  <span>{t.name}</span>
                  <span className="team-arrow">›</span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Spiele */}
        <div className="games-column">
          {upcoming.length > 0 && (
            <div className="card">
              <h3 className="card-title">Upcoming Games</h3>
              <div className="games-list">
                {upcoming.map((g) => <GameCard key={g.id} game={g} showScore={false} />)}
              </div>
            </div>
          )}

          <div className="card">
            <h3 className="card-title">Last Results <span className="card-subtitle">Sets won</span></h3>
            <div className="games-list">
              {lastGames.length === 0 ? (
                <p className="no-data">No results found</p>
              ) : (
                lastGames.map((g) => <GameCard key={g.id} game={g} showScore={true} />)
              )}
            </div>
          </div>
        </div>

        {/* Tabelle */}
        <div className="card">
          <h3 className="card-title">Standings <span className="card-subtitle">W-L · Pts</span></h3>
          <div className="standings-list">
            {standings.length === 0 ? (
              <p className="no-data">No standings available</p>
            ) : (
              standings.map((s, i) => (
                <div key={`${s.team?.id ?? 'x'}-${i}`} className={`standing-item${i < 3 ? ' top-three' : ''}`}>
                  <span className="position">{s.position ?? i + 1}</span>
                  {s.team?.logo && <img src={s.team.logo} alt="" className="team-logo" />}
                  <span className="standing-team-name">{s.team?.name}</span>
                  <span className="standing-record" title="Wins - Losses">
                    {s.games?.win?.total ?? 0}-{s.games?.lose?.total ?? 0}
                  </span>
                  <span className="points">{s.points}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {selectedTeam && (
        <TeamModal
          team={selectedTeam}
          leagueId={leagueId}
          season={season}
          games={games}
          onClose={() => setSelectedTeam(null)}
        />
      )}
    </div>
  );
}

export default LeagueDetail;

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchLeagues } from '../services/api';
import Breadcrumb from '../components/Breadcrumb';

// Handle both flat { id, name } and nested { league: { id, name } } shapes
const getId = (l) => l.league?.id ?? l.id;
const getName = (l) => l.league?.name ?? l.name;
const FREE_PLAN_MAX_SEASON = 2024;

const getLatestSeason = (l) => {
  const seasons = l.seasons ?? [];
  if (seasons.length === 0) return FREE_PLAN_MAX_SEASON;
  const years = seasons
    .map((s) => (typeof s === 'number' ? s : (s.year ?? s.season ?? null)))
    .filter((y) => y !== null && y <= FREE_PLAN_MAX_SEASON);
  return years.length > 0 ? Math.max(...years) : FREE_PLAN_MAX_SEASON;
};

function LeagueSelect() {
  const { country } = useParams();
  const decodedCountry = decodeURIComponent(country);
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    fetchLeagues(decodedCountry)
      .then((data) => {
        if (cancelled) return;
        setLeagues(data || []);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [decodedCountry, retryCount]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setRetryCount((c) => c + 1);
  };

  const handleLeagueClick = (league) => {
    const id = getId(league);
    const name = encodeURIComponent(getName(league));
    const season = getLatestSeason(league) ?? '';
    navigate(`/league/${id}/${country}/${name}/${season}`);
  };

  const breadcrumbs = [
    { label: 'Home', path: '/' },
    { label: 'Country Selection', path: '/' },
    { label: decodedCountry },
  ];

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner" />
        <p>Loading leagues...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error">Failed to load leagues: {error}</p>
        <button className="btn-retry" onClick={handleRetry}>Try again</button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <Breadcrumb items={breadcrumbs} />
      <div className="select-card">
        <div className="select-card-icon">🏆</div>
        <h2>Please select a League for more info</h2>
        <p className="select-card-hint">Available leagues in {decodedCountry}</p>
        <div className="league-buttons">
          {leagues.length === 0 ? (
            <p className="no-data">No leagues found for {decodedCountry}</p>
          ) : (
            leagues
              .filter((l) => getId(l) && getName(l))
              .map((l) => (
                <button
                  key={getId(l)}
                  onClick={() => handleLeagueClick(l)}
                  className="btn-league"
                >
                  {getName(l)}
                </button>
              ))
          )}
        </div>
      </div>
    </div>
  );
}

export default LeagueSelect;

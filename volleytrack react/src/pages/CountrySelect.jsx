import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchCountries } from '../services/api';

// Schnellauswahl für starke Volleyball-Länder
const POPULAR = ['Switzerland', 'Italy', 'Poland', 'Brazil', 'Turkey', 'France'];

function CountrySelect() {
  const [countries, setCountries] = useState([]);
  const [selected, setSelected] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    fetchCountries()
      .then((data) => {
        if (cancelled) return;
        const sorted = [...data].sort((a, b) => a.name.localeCompare(b.name));
        setCountries(sorted);
        if (sorted.length > 0) setSelected(sorted[0].name);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [retryCount]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setRetryCount((c) => c + 1);
  };

  const handleGo = () => {
    if (selected) navigate(`/leagues/${encodeURIComponent(selected)}`);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner" />
        <p>Loading countries...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p className="error">Failed to load countries: {error}</p>
        <button className="btn-retry" onClick={handleRetry}>Try again</button>
      </div>
    );
  }

  return (
    <div className="page-container centered">
      <div className="select-card">
        <div className="select-card-icon">🌍</div>
        <h2>Please select a country from the list</h2>
        <p className="select-card-hint">Choose a country to explore its volleyball leagues</p>
        <div className="select-group">
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="select-input"
            aria-label="Select a country"
          >
            {countries.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <button onClick={handleGo} className="btn-primary" disabled={!selected}>
          View Leagues →
        </button>

        <div className="popular">
          Popular
          <div className="popular-buttons">
            {POPULAR.map((name) => (
              <button key={name} className="btn-popular" onClick={() => navigate(`/leagues/${encodeURIComponent(name)}`)}>
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CountrySelect;

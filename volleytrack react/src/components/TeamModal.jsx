import { useEffect, useState } from 'react';
import { fetchTeamStats } from '../services/api';
import { getTeamForm, parseTeamStats } from '../services/teamStats';

function TeamModal({ team, leagueId, season, games = [], onClose }) {
  const form = getTeamForm(games, team.id); // ohne zusätzliche API-Anfrage
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTeamStats(team.id, leagueId, season)
      .then((data) => setStats(parseTeamStats(data)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [team.id, leagueId, season]);

  // Modal mit der Escape-Taste schliessen
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-header">
          {team.logo ? (
            <img src={team.logo} alt={team.name} className="modal-team-logo" />
          ) : (
            <div className="modal-team-logo-placeholder">🏐</div>
          )}
          <div>
            <h2 className="modal-team-name">{team.name}</h2>
            <p className="modal-team-meta">Season {season}</p>
          </div>
        </div>

        {loading && (
          <div className="modal-loading">
            <div className="loading-spinner" />
          </div>
        )}

        {error && <p className="modal-error">Could not load statistics: {error}</p>}

        {!loading && stats && (
          <div className="modal-stats">
            <div className="stat-row">
              <div className="stat-box">
                <span className="stat-value">{stats.played}</span>
                <span className="stat-label">Games</span>
              </div>
              <div className="stat-box wins">
                <span className="stat-value">{stats.wins}</span>
                <span className="stat-label">Wins</span>
              </div>
              <div className="stat-box losses">
                <span className="stat-value">{stats.losses}</span>
                <span className="stat-label">Losses</span>
              </div>
              <div className="stat-box rate">
                <span className="stat-value">{stats.winRate}%</span>
                <span className="stat-label">Win Rate</span>
              </div>
            </div>

            <div className="win-bar-wrap">
              <div className="win-bar" style={{ width: `${stats.winRate}%` }} />
            </div>

            {form.length > 0 && (
              <div className="form-row">
                <span className="ha-label">Last {form.length} games</span>
                <span className="form-badges">
                  {form.map((result, i) => (
                    <span key={i} className={`form-badge ${result === 'W' ? 'win' : 'loss'}`}>{result}</span>
                  ))}
                </span>
              </div>
            )}

            <div className="ha-row">
              <div className="ha-box">
                <span className="ha-label">Home</span>
                <span className="ha-value">{stats.homeWins}W / {stats.homeLosses}L</span>
              </div>
              <div className="ha-box">
                <span className="ha-label">Away</span>
                <span className="ha-value">{stats.awayWins}W / {stats.awayLosses}L</span>
              </div>
              <div className="ha-box">
                <span className="ha-label">Sets</span>
                <span className="ha-value">{stats.setsWon} : {stats.setsLost}</span>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && !stats && (
          <p className="no-data">No statistics available for this team</p>
        )}
      </div>
    </div>
  );
}

export default TeamModal;

// Die letzten Spiele eines Teams als Siege/Niederlagen, neueste zuerst: ['W', 'L', 'W', ...]
export function getTeamForm(games, teamId, count = 5) {
  return games
    .filter((g) => g.status?.short === 'FT' && (g.teams?.home?.id === teamId || g.teams?.away?.id === teamId))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, count)
    .map((g) => {
      const isHome = g.teams.home.id === teamId;
      const own = isHome ? g.scores.home : g.scores.away;
      const other = isHome ? g.scores.away : g.scores.home;
      return own > other ? 'W' : 'L';
    });
}

// Wandelt die Team-Statistik der API in einfache Zahlen um.
// API-Format: games.played.all, games.wins.all.total, games.wins.home.total, goals.for.total.all ...
// (bei Volleyball sind "goals" die gewonnenen bzw. verlorenen Sätze)
export function parseTeamStats(stats) {
  const games = stats?.games;
  if (!games || !games.played?.all) return null;

  return {
    played: games.played.all,
    wins: games.wins.all.total,
    losses: games.loses.all.total,
    winRate: Math.round(parseFloat(games.wins.all.percentage)),
    homeWins: games.wins.home.total,
    homeLosses: games.loses.home.total,
    awayWins: games.wins.away.total,
    awayLosses: games.loses.away.total,
    setsWon: stats.goals?.for?.total?.all ?? 0,
    setsLost: stats.goals?.against?.total?.all ?? 0,
  };
}

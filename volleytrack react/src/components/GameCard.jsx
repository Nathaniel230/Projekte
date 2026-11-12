// Ein Spiel: Heimteam, Resultat (oder Datum) und Auswärtsteam.
// Die API liefert das Resultat als gewonnene Sätze, z.B. scores: { home: 3, away: 1 }
function GameCard({ game, showScore }) {
  const home = game.teams?.home?.name ?? '?';
  const away = game.teams?.away?.name ?? '?';
  const date = new Date(game.date).toLocaleDateString('de-CH', {
    day: '2-digit',
    month: '2-digit',
  });

  return (
    <div className="game-item">
      <span className="team-name home">{home}</span>
      {showScore ? (
        <span className="score" title={date}>
          {game.scores?.home ?? '-'} : {game.scores?.away ?? '-'}
        </span>
      ) : (
        <span className="game-date">{date}</span>
      )}
      <span className="team-name away">{away}</span>
    </div>
  );
}

export default GameCard;

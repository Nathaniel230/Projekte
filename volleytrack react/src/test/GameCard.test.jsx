import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import GameCard from '../components/GameCard';

const makeGame = (overrides = {}) => ({
  id: 1,
  date: '2024-10-15T18:00:00',
  teams: { home: { name: 'Team A' }, away: { name: 'Team B' } },
  scores: { home: 3, away: 1 }, // so liefert die Volleyball-API das Resultat (Sätze)
  status: { short: 'FT' },
  ...overrides,
});

describe('GameCard', () => {
  it('renders home and away team names', () => {
    render(<GameCard game={makeGame()} showScore={false} />);
    expect(screen.getByText('Team A')).toBeInTheDocument();
    expect(screen.getByText('Team B')).toBeInTheDocument();
  });

  it('shows the score when showScore is true', () => {
    render(<GameCard game={makeGame()} showScore={true} />);
    expect(screen.getByText('3 : 1')).toBeInTheDocument();
  });

  it('shows the date when showScore is false', () => {
    render(<GameCard game={makeGame()} showScore={false} />);
    // Date is formatted as dd.MM in de-CH locale
    expect(screen.getByText(/15\.10/)).toBeInTheDocument();
  });

  it('falls back to "?" when team name is missing', () => {
    const game = makeGame({ teams: { home: {}, away: {} } });
    render(<GameCard game={game} showScore={false} />);
    expect(screen.getAllByText('?')).toHaveLength(2);
  });

  it('shows "-" for missing scores', () => {
    const game = makeGame({ scores: {} });
    render(<GameCard game={game} showScore={true} />);
    expect(screen.getByText('- : -')).toBeInTheDocument();
  });
});

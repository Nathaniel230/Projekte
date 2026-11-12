import { describe, it, expect } from 'vitest';
import { getTeamForm, parseTeamStats } from '../services/teamStats';

describe('getTeamForm', () => {
  const game = (date, homeId, awayId, home, away) => ({
    date, status: { short: 'FT' }, teams: { home: { id: homeId }, away: { id: awayId } }, scores: { home, away },
  });

  it('returns the last results of a team, newest first', () => {
    const games = [
      game('2024-10-01', 1, 2, 3, 0), // Team 1 gewinnt zuhause
      game('2024-10-08', 3, 1, 3, 2), // Team 1 verliert auswärts
      game('2024-10-15', 4, 5, 3, 1), // anderes Spiel
    ];
    expect(getTeamForm(games, 1)).toEqual(['L', 'W']);
  });
});

// Ausschnitt aus einer echten API-Antwort (Lube Civitanova, SuperLega 2024)
const apiResponse = {
  games: {
    played: { home: 17, away: 18, all: 35 },
    wins: {
      home: { total: 14, percentage: '82.35' },
      away: { total: 7, percentage: '38.89' },
      all: { total: 21, percentage: '60.00' },
    },
    loses: {
      home: { total: 3, percentage: '17.65' },
      away: { total: 11, percentage: '61.11' },
      all: { total: 14, percentage: '40.00' },
    },
  },
  goals: {
    for: { total: { home: 48, away: 32, all: 80 } },
    against: { total: { home: 14, away: 37, all: 51 } },
  },
};

describe('parseTeamStats', () => {
  it('reads games, wins, losses and win rate', () => {
    const stats = parseTeamStats(apiResponse);
    expect(stats.played).toBe(35);
    expect(stats.wins).toBe(21);
    expect(stats.losses).toBe(14);
    expect(stats.winRate).toBe(60);
  });

  it('reads home/away record and sets', () => {
    const stats = parseTeamStats(apiResponse);
    expect(stats.homeWins).toBe(14);
    expect(stats.awayLosses).toBe(11);
    expect(stats.setsWon).toBe(80);
    expect(stats.setsLost).toBe(51);
  });

  it('returns null when there is no data', () => {
    expect(parseTeamStats(null)).toBeNull();
    expect(parseTeamStats({ games: { played: { all: 0 } } })).toBeNull();
  });
});

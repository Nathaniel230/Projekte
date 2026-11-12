import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchCountries, fetchLeagues, fetchTeams, fetchGames, fetchStandings } from '../services/api';

const mockFetch = (payload) =>
  vi.fn().mockResolvedValue({
    ok: true,
    json: async () => payload,
  });

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear(); // Cache leeren, damit jeder Test echt "fetcht"
});

describe('api service', () => {
  it('fetchCountries returns the response array', async () => {
    globalThis.fetch = mockFetch({ response: [{ name: 'Switzerland' }], errors: {} });
    const result = await fetchCountries();
    expect(result).toEqual([{ name: 'Switzerland' }]);
  });

  it('fetchLeagues encodes the country in the URL', async () => {
    globalThis.fetch = mockFetch({ response: [], errors: {} });
    await fetchLeagues('United States');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('United%20States'),
      expect.any(Object)
    );
  });

  it('fetchTeams passes leagueId and season', async () => {
    globalThis.fetch = mockFetch({ response: [], errors: {} });
    await fetchTeams(42, 2024);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('league=42&season=2024'),
      expect.any(Object)
    );
  });

  it('fetchGames passes leagueId and season', async () => {
    globalThis.fetch = mockFetch({ response: [], errors: {} });
    await fetchGames(10, 2024);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('league=10&season=2024'),
      expect.any(Object)
    );
  });

  it('fetchStandings passes leagueId and season', async () => {
    globalThis.fetch = mockFetch({ response: [], errors: {} });
    await fetchStandings(7, 2024);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('league=7&season=2024'),
      expect.any(Object)
    );
  });

  it('throws on non-ok HTTP status', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 401, statusText: 'Unauthorized' });
    await expect(fetchCountries()).rejects.toThrow('API error 401');
  });

  it('uses the cache for the second identical request', async () => {
    globalThis.fetch = mockFetch({ response: [{ name: 'Italy' }], errors: {} });
    await fetchCountries();
    const second = await fetchCountries();
    expect(second).toEqual([{ name: 'Italy' }]);
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
  });

  it('throws when the API response contains errors', async () => {
    globalThis.fetch = mockFetch({ response: [], errors: { token: 'Invalid token' } });
    await expect(fetchCountries()).rejects.toThrow('Invalid token');
  });

  it('shows a clear message when the daily limit is reached', async () => {
    globalThis.fetch = mockFetch({ response: [], errors: { requests: 'You have reached the request limit for the day' } });
    await expect(fetchCountries()).rejects.toThrow('Daily API limit reached');
  });
});

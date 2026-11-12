import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CountrySelect from '../pages/CountrySelect';
import * as api from '../services/api';

vi.mock('../services/api');

const renderPage = () => render(<MemoryRouter><CountrySelect /></MemoryRouter>);

describe('CountrySelect', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('shows a loading spinner initially', () => {
    api.fetchCountries.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByText(/loading countries/i)).toBeInTheDocument();
  });

  it('renders a sorted list of countries after loading', async () => {
    api.fetchCountries.mockResolvedValue([
      { name: 'Switzerland' },
      { name: 'Austria' },
      { name: 'Germany' },
    ]);
    renderPage();
    await waitFor(() => expect(screen.getByRole('combobox')).toBeInTheDocument());
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveValue('Austria');
    expect(options[1]).toHaveValue('Germany');
    expect(options[2]).toHaveValue('Switzerland');
  });

  it('shows an error message and retry button on failure', async () => {
    api.fetchCountries.mockRejectedValue(new Error('Network error'));
    renderPage();
    await waitFor(() => expect(screen.getByText(/network error/i)).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('retries the API call when the retry button is clicked', async () => {
    api.fetchCountries
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValue([{ name: 'Switzerland' }]);

    renderPage();
    await waitFor(() => screen.getByRole('button', { name: /try again/i }));
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    await waitFor(() => expect(screen.getByRole('combobox')).toBeInTheDocument());
    expect(api.fetchCountries).toHaveBeenCalledTimes(2);
  });

  it('keeps the "View Leagues" button disabled when no country is selected', async () => {
    api.fetchCountries.mockResolvedValue([]);
    renderPage();
    await waitFor(() => expect(screen.queryByText(/loading/i)).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: /view leagues/i })).toBeDisabled();
  });
});

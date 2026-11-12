import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import Breadcrumb from '../components/Breadcrumb';

const renderWithRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('Breadcrumb', () => {
  it('renders all item labels', () => {
    const items = [
      { label: 'Home', path: '/' },
      { label: 'Switzerland', path: '/leagues/Switzerland' },
      { label: 'NLA' },
    ];
    renderWithRouter(<Breadcrumb items={items} />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Switzerland')).toBeInTheDocument();
    expect(screen.getByText('NLA')).toBeInTheDocument();
  });

  it('renders links for items with a path', () => {
    const items = [{ label: 'Home', path: '/' }, { label: 'Current' }];
    renderWithRouter(<Breadcrumb items={items} />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('renders the last item without a link', () => {
    const items = [{ label: 'Home', path: '/' }, { label: 'NLA' }];
    renderWithRouter(<Breadcrumb items={items} />);
    const current = screen.getByText('NLA');
    expect(current.tagName).not.toBe('A');
    expect(current).toHaveClass('breadcrumb-current');
  });

  it('renders separators between items', () => {
    const items = [{ label: 'A', path: '/' }, { label: 'B', path: '/b' }, { label: 'C' }];
    renderWithRouter(<Breadcrumb items={items} />);
    const seps = screen.getAllByText('›');
    expect(seps).toHaveLength(2);
  });
});

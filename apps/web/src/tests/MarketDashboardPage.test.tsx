import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { MarketDashboardPage } from '@/components/MarketDashboard/MarketDashboardPage';
import { useWatchlistStore } from '@/store/watchlistStore';
import { useQuoteStore } from '@/store/quoteStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { resetMockBackend } from '@/mocks/mockBackend';
import { marketDataService } from '@/services/api/marketDataService';

beforeEach(() => {
  window.localStorage.clear();
  resetMockBackend();
  useWatchlistStore.getState().reset();
  useQuoteStore.getState().reset();
  usePreferencesStore.getState().reset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('MarketDashboardPage', () => {
  test('renders default watchlist and opens drawer with quote details', async () => {
    render(<MarketDashboardPage />);

    // Wait for watchlist and quotes to load
    await screen.findByText('Core Tech');

    const detailTrigger = await screen.findByLabelText(/view details for AAPL/i);
    await userEvent.click(detailTrigger);

    expect(await screen.findByText('AAPL')).toBeInTheDocument();
    expect(await screen.findByText(/Key Stats/i)).toBeInTheDocument();
  });

  test('allows adding a symbol via search with optimistic update', async () => {
    render(<MarketDashboardPage />);

    const searchInput = await screen.findByLabelText(/Add to watchlist/i);
    await userEvent.type(searchInput, 'UBER');

    const option = await screen.findByRole('option', { name: /Uber Technologies Inc./i });
    await userEvent.click(option);

    await waitFor(() => {
      const sidebar = screen.getByRole('tablist');
      expect(within(sidebar).getByText(/Innovation/i)).toBeInTheDocument();
    });

    expect(await screen.findByLabelText(/view details for UBER/i)).toBeInTheDocument();
  });

  test('fetches new chart data when timeframe changes', async () => {
    const spy = vi.spyOn(marketDataService, 'fetchChart');
    render(<MarketDashboardPage />);

    const trigger = await screen.findByLabelText(/view details for AAPL/i);
    await userEvent.click(trigger);

    await screen.findByText('AAPL');

    const timeframeButton = await screen.findByRole('button', { name: '1W' });
    await userEvent.click(timeframeButton);

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith('AAPL', '1W');
    });
  });
});

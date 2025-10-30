import { create } from 'zustand';
import type { SymbolSummary, Watchlist } from '@/types';
import { watchlistService } from '@/services/api/watchlistService';

interface WatchlistState {
  watchlists: Watchlist[];
  activeWatchlistId: string | null;
  loading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  setActiveWatchlist: (watchlistId: string) => void;
  addSymbol: (watchlistId: string, symbol: SymbolSummary) => Promise<void>;
  removeSymbol: (watchlistId: string, symbol: string) => Promise<void>;
  createWatchlist: (name: string) => Promise<Watchlist>;
  reset: () => void;
}

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
  watchlists: [],
  activeWatchlistId: null,
  loading: false,
  error: null,

  initialize: async () => {
    if (get().loading || get().watchlists.length > 0) return;
    set({ loading: true, error: null });
    try {
      const watchlists = await watchlistService.fetchAll();
      set({
        watchlists,
        activeWatchlistId: watchlists[0]?.id ?? null,
        loading: false
      });
    } catch (error: any) {
      set({ error: error?.message ?? 'Failed to load watchlists', loading: false });
    }
  },

  setActiveWatchlist: (watchlistId: string) => {
    set({ activeWatchlistId: watchlistId });
  },

  addSymbol: async (watchlistId: string, symbol: SymbolSummary) => {
    const previous = get().watchlists;
    const optimistic = previous.map((watchlist) =>
      watchlist.id === watchlistId && !watchlist.symbols.includes(symbol.symbol)
        ? { ...watchlist, symbols: [...watchlist.symbols, symbol.symbol] }
        : watchlist
    );
    set({ watchlists: optimistic });

    try {
      await watchlistService.addSymbol(watchlistId, symbol.symbol);
    } catch (error) {
      set({ watchlists: previous });
      throw error;
    }
  },

  removeSymbol: async (watchlistId: string, symbol: string) => {
    const previous = get().watchlists;
    const optimistic = previous.map((watchlist) =>
      watchlist.id === watchlistId
        ? { ...watchlist, symbols: watchlist.symbols.filter((candidate) => candidate !== symbol) }
        : watchlist
    );
    set({ watchlists: optimistic });

    try {
      await watchlistService.removeSymbol(watchlistId, symbol);
    } catch (error) {
      set({ watchlists: previous });
      throw error;
    }
  },

  createWatchlist: async (name: string) => {
    const watchlist = await watchlistService.create(name);
    set((state) => ({ watchlists: [...state.watchlists, watchlist] }));
    return watchlist;
  },

  reset: () => {
    set({ watchlists: [], activeWatchlistId: null, loading: false, error: null });
  }
}));

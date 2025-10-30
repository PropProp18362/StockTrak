import { create } from 'zustand';
import type { Timeframe, UserPreferences } from '@/types';
import { preferencesService } from '@/services/api/preferencesService';

interface PreferencesState extends UserPreferences {
  ready: boolean;
  loading: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  setDefaultTimeframe: (timeframe: Timeframe) => Promise<void>;
  setFavoriteMetrics: (metrics: UserPreferences['favoriteMetrics']) => Promise<void>;
  setDefaultWatchlist: (watchlistId: string) => Promise<void>;
  reset: () => void;
}

const initialState: PreferencesState = {
  defaultTimeframe: '1D',
  favoriteMetrics: ['marketCap', 'volume', 'peRatio'],
  defaultWatchlistId: null,
  ready: false,
  loading: false,
  error: null,
  hydrate: async () => {},
  setDefaultTimeframe: async () => {},
  setFavoriteMetrics: async () => {},
  setDefaultWatchlist: async () => {},
  reset: () => {}
};

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  ...initialState,

  hydrate: async () => {
    if (get().ready || get().loading) return;
    set({ loading: true });
    try {
      const preferences = await preferencesService.fetch();
      set({ ...preferences, loading: false, ready: true });
    } catch (error: any) {
      set({ error: error?.message ?? 'Failed to load preferences', loading: false });
    }
  },

  setDefaultTimeframe: async (timeframe: Timeframe) => {
    set({ defaultTimeframe: timeframe });
    await preferencesService.update({ defaultTimeframe: timeframe });
  },

  setFavoriteMetrics: async (metrics: UserPreferences['favoriteMetrics']) => {
    set({ favoriteMetrics: metrics });
    await preferencesService.update({ favoriteMetrics: metrics });
  },

  setDefaultWatchlist: async (watchlistId: string) => {
    set({ defaultWatchlistId: watchlistId });
    await preferencesService.update({ defaultWatchlistId: watchlistId });
  },

  reset: () => {
    set({
      defaultTimeframe: '1D',
      favoriteMetrics: ['marketCap', 'volume', 'peRatio'],
      defaultWatchlistId: null,
      ready: false,
      loading: false,
      error: null
    });
  }
}));

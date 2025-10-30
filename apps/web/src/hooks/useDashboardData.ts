import { useEffect, useMemo } from 'react';
import { useWatchlistStore } from '@/store/watchlistStore';
import { usePreferencesStore } from '@/store/preferencesStore';

export const useDashboardData = () => {
  const watchlists = useWatchlistStore((state) => state.watchlists);
  const initializeWatchlists = useWatchlistStore((state) => state.initialize);
  const setActiveWatchlist = useWatchlistStore((state) => state.setActiveWatchlist);
  const activeWatchlistId = useWatchlistStore((state) => state.activeWatchlistId);
  const watchlistsLoading = useWatchlistStore((state) => state.loading);
  const watchlistsError = useWatchlistStore((state) => state.error);

  const hydratePreferences = usePreferencesStore((state) => state.hydrate);
  const preferencesReady = usePreferencesStore((state) => state.ready);
  const preferencesLoading = usePreferencesStore((state) => state.loading);
  const preferencesError = usePreferencesStore((state) => state.error);
  const defaultWatchlistId = usePreferencesStore((state) => state.defaultWatchlistId);
  const defaultTimeframe = usePreferencesStore((state) => state.defaultTimeframe);
  const favoriteMetrics = usePreferencesStore((state) => state.favoriteMetrics);
  const setDefaultTimeframe = usePreferencesStore((state) => state.setDefaultTimeframe);
  const setFavoriteMetrics = usePreferencesStore((state) => state.setFavoriteMetrics);
  const setDefaultWatchlistPreference = usePreferencesStore((state) => state.setDefaultWatchlist);

  useEffect(() => {
    initializeWatchlists();
  }, [initializeWatchlists]);

  useEffect(() => {
    hydratePreferences();
  }, [hydratePreferences]);

  useEffect(() => {
    if (!preferencesReady || !defaultWatchlistId) return;
    const exists = watchlists.some((watchlist) => watchlist.id === defaultWatchlistId);
    if (exists) {
      setActiveWatchlist(defaultWatchlistId);
    }
  }, [preferencesReady, defaultWatchlistId, watchlists, setActiveWatchlist]);

  const activeWatchlist = useMemo(
    () => watchlists.find((watchlist) => watchlist.id === activeWatchlistId) ?? null,
    [watchlists, activeWatchlistId]
  );

  return {
    watchlists,
    activeWatchlist,
    activeWatchlistId,
    setActiveWatchlist,
    watchlistsLoading,
    watchlistsError,
    preferences: {
      ready: preferencesReady,
      loading: preferencesLoading,
      error: preferencesError,
      defaultWatchlistId,
      defaultTimeframe,
      favoriteMetrics,
      setDefaultTimeframe,
      setFavoriteMetrics,
      setDefaultWatchlist: setDefaultWatchlistPreference
    }
  };
};

import { useEffect, useMemo, useState } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useRealtimeQuotes } from '@/hooks/useRealtimeQuotes';
import { WatchlistSidebar } from '../Watchlists/WatchlistSidebar';
import { QuotesGrid } from '../Quotes/QuotesGrid';
import { TickerDetailDrawer } from '../TickerDetail/TickerDetailDrawer';
import { TickerQuickSearch } from '../Search/TickerQuickSearch';
import { TrendingMovers } from '../Trending/TrendingMovers';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { PreferencesMenu } from '../Header/PreferencesMenu';

export const MarketDashboardPage = () => {
  const {
    watchlists,
    activeWatchlist,
    setActiveWatchlist,
    watchlistsLoading,
    watchlistsError,
    preferences
  } = useDashboardData();

  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);

  const symbols = useMemo(() => activeWatchlist?.symbols ?? [], [activeWatchlist]);
  useRealtimeQuotes(symbols);

  useEffect(() => {
    if (!selectedSymbol && symbols.length > 0) {
      setSelectedSymbol(symbols[0]);
    }
    if (selectedSymbol && symbols.length > 0 && !symbols.includes(selectedSymbol)) {
      setSelectedSymbol(symbols[0]);
    }
    if (symbols.length === 0) {
      setSelectedSymbol(null);
    }
  }, [symbols, selectedSymbol]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-[#0f1b3d] to-[#050b1d] px-4 py-6 text-slate-100">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/5 bg-surface/60 p-6 backdrop-blur">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Live Markets</h1>
            <p className="text-sm text-white/60">
              Curated watchlists, lightning-fast quotes, and actionable insights tailored to you.
            </p>
          </div>

          <div className="flex flex-col items-end gap-3 sm:flex-row sm:items-center">
            <Badge tone="accent" className="shadow-inner shadow-accent/30">
              Live Feed
            </Badge>
            <PreferencesMenu preferences={preferences} />
            <Button variant="secondary" size="sm">
              Export Snapshot
            </Button>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr_360px] xl:grid-cols-[320px_1fr_380px]">
          <WatchlistSidebar
            watchlists={watchlists}
            activeWatchlistId={activeWatchlist?.id ?? null}
            onSelectWatchlist={setActiveWatchlist}
            loading={watchlistsLoading}
            error={watchlistsError}
            onSymbolSelected={setSelectedSymbol}
            selectedSymbol={selectedSymbol}
          />

          <div className="flex min-w-0 flex-col gap-6">
            <TickerQuickSearch
              watchlistId={activeWatchlist?.id ?? null}
              onSymbolAdded={setSelectedSymbol}
            />
            <QuotesGrid
              watchlistName={activeWatchlist?.name ?? 'Watchlist'}
              symbols={symbols}
              selectedSymbol={selectedSymbol}
              onSelectSymbol={setSelectedSymbol}
            />
            <TrendingMovers />
          </div>

          <TickerDetailDrawer
            symbol={selectedSymbol}
            watchlistName={activeWatchlist?.name ?? ''}
            onClose={() => setSelectedSymbol(null)}
            defaultTimeframe={preferences.defaultTimeframe}
            favoriteMetrics={preferences.favoriteMetrics}
          />
        </div>
      </div>
    </div>
  );
};

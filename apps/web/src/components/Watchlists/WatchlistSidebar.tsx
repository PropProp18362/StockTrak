import { Fragment, useMemo } from 'react';
import type { Watchlist } from '@/types';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { useWatchlistStore } from '@/store/watchlistStore';
import { useQuoteStore } from '@/store/quoteStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import clsx from 'clsx';

interface WatchlistSidebarProps {
  watchlists: Watchlist[];
  activeWatchlistId: string | null;
  onSelectWatchlist: (watchlistId: string) => void;
  loading: boolean;
  error: string | null;
  selectedSymbol: string | null;
  onSymbolSelected: (symbol: string) => void;
}

export const WatchlistSidebar = ({
  watchlists,
  activeWatchlistId,
  onSelectWatchlist,
  loading,
  error,
  selectedSymbol,
  onSymbolSelected
}: WatchlistSidebarProps) => {
  const removeSymbol = useWatchlistStore((state) => state.removeSymbol);
  const setDefaultWatchlist = useWatchlistStore((state) => state.setActiveWatchlist);
  const updateDefaultPreference = usePreferencesStore((state) => state.setDefaultWatchlist);

  const quotes = useQuoteStore((state) => state.quotes);

  const activeWatchlist = useMemo(
    () => watchlists.find((watchlist) => watchlist.id === activeWatchlistId) ?? null,
    [watchlists, activeWatchlistId]
  );

  return (
    <aside className="flex h-full min-h-[680px] flex-col gap-4 rounded-3xl border border-white/5 bg-surface/70 p-4 backdrop-blur">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-white/70">Watchlists</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const name = window.prompt('Name your new watchlist');
            if (name) {
              useWatchlistStore.getState().createWatchlist(name).then((watchlist) => {
                setDefaultWatchlist(watchlist.id);
                updateDefaultPreference(watchlist.id).catch((error) => {
                  console.warn('Failed to persist default watchlist preference', error);
                });
              });
            }
          }}
        >
          + New
        </Button>
      </div>

      <nav className="flex flex-col gap-2" role="tablist" aria-label="Watchlists">
        {loading && watchlists.length === 0 && (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        )}

        {watchlists.map((watchlist) => (
          <button
            key={watchlist.id}
            type="button"
            role="tab"
            aria-selected={watchlist.id === activeWatchlistId}
            className={clsx(
              'focus-ring flex w-full items-center justify-between rounded-2xl border border-transparent px-4 py-3 text-left transition-colors',
              watchlist.id === activeWatchlistId
                ? 'bg-white/10 text-white shadow-inner shadow-brand/30'
                : 'bg-white/5 text-white/70 hover:bg-white/10'
            )}
            onClick={() => onSelectWatchlist(watchlist.id)}
          >
            <div>
              <p className="text-sm font-semibold tracking-tight">{watchlist.name}</p>
              <p className="text-xs text-white/50">{watchlist.symbols.length} symbols</p>
            </div>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 text-white/40">
              <path
                fill="currentColor"
                d="M9.49 6.38a1 1 0 0 0 0 1.41L13.7 12l-4.21 4.21a1 1 0 1 0 1.41 1.41l4.92-4.92a1 1 0 0 0 0-1.41L10.9 6.38a1 1 0 0 0-1.41 0z"
              />
            </svg>
          </button>
        ))}
      </nav>

      <div className="mt-2 flex flex-1 flex-col rounded-2xl border border-white/5 bg-black/20 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">{activeWatchlist?.name ?? 'Select a watchlist'}</h3>
          <span className="text-xs text-white/40">{activeWatchlist?.symbols.length ?? 0} tickers</span>
        </div>

        <div className="mt-3 flex-1 space-y-2 overflow-auto pr-2">
          {error && (
            <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </p>
          )}

          {loading && watchlists.length === 0 && (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          )}

          {!loading && activeWatchlist?.symbols.length === 0 && (
            <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-white/50">
              Add symbols using the search above to start tracking live quotes.
            </p>
          )}

          {activeWatchlist?.symbols.map((symbol) => {
            const quote = quotes[symbol];
            const isPositive = (quote?.changePercent ?? 0) >= 0;
            return (
              <Fragment key={symbol}>
                <button
                  type="button"
                  onClick={() => onSymbolSelected(symbol)}
                  className={clsx(
                    'focus-ring flex w-full items-center justify-between rounded-2xl border px-3 py-2.5 text-left transition-colors',
                    symbol === selectedSymbol
                      ? 'border-accent/80 bg-accent/10 text-white'
                      : 'border-transparent bg-white/5 text-white/80 hover:border-white/20 hover:bg-white/10'
                  )}
                >
                  <div>
                    <p className="font-mono text-sm font-semibold tracking-tight text-white">{symbol}</p>
                    {quote ? (
                      <span className={clsx('text-xs font-medium', isPositive ? 'text-emerald-400' : 'text-rose-400')}>
                        {quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
                      </span>
                    ) : (
                      <span className="text-xs text-white/40">streaming...</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-white/50">
                    <span>{quote ? `$${quote.price.toFixed(2)}` : '--'}</span>
                    <button
                      type="button"
                      className="rounded-full border border-white/10 p-1 text-white/40 transition hover:border-rose-500/40 hover:text-rose-300"
                      aria-label={`Remove ${symbol}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (activeWatchlist?.id) {
                          removeSymbol(activeWatchlist.id, symbol);
                        }
                      }}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5">
                        <path
                          fill="currentColor"
                          d="M6 7h12a1 1 0 0 1 0 2h-1v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9H6a1 1 0 1 1 0-2zm3 0v9h6V7H9zm2-4h2a1 1 0 0 1 1 1v1H10V4a1 1 0 0 1 1-1z"
                        />
                      </svg>
                    </button>
                  </div>
                </button>
              </Fragment>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

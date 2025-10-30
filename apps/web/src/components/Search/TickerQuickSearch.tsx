import { useState } from 'react';
import clsx from 'clsx';
import { useTickerSearch } from '@/hooks/useTickerSearch';
import { useWatchlistStore } from '@/store/watchlistStore';
import type { SymbolSummary } from '@/types';
import { Badge } from '../ui/Badge';

interface TickerQuickSearchProps {
  watchlistId: string | null;
  onSymbolAdded: (symbol: string) => void;
}

export const TickerQuickSearch = ({ watchlistId, onSymbolAdded }: TickerQuickSearchProps) => {
  const { query, setQuery, results, loading, error, reset } = useTickerSearch();
  const addSymbol = useWatchlistStore((state) => state.addSymbol);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSelect = async (symbol: SymbolSummary) => {
    if (!watchlistId) return;
    setStatus('idle');
    try {
      await addSymbol(watchlistId, symbol);
      onSymbolAdded(symbol.symbol);
      reset();
      setStatus('success');
      window.setTimeout(() => setStatus('idle'), 1600);
    } catch (err) {
      console.error(err);
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 2000);
    }
  };

  return (
    <div className="rounded-3xl border border-white/5 bg-surface/60 p-4 backdrop-blur">
      <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-white/50" htmlFor="ticker-search">
        Add to watchlist
      </label>
      <div className="mt-2 relative">
        <input
          id="ticker-search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="ticker-search-results"
          placeholder={watchlistId ? 'Search tickers, companies, or sectors' : 'Select a watchlist to add symbols'}
          disabled={!watchlistId}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="focus-ring w-full rounded-2xl border border-white/10 bg-black/30 px-5 py-3 text-sm font-medium text-white placeholder:text-white/30 disabled:opacity-40"
        />
        {status === 'success' && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-400">
            Added
          </span>
        )}
        {status === 'error' && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-rose-400">
            Failed
          </span>
        )}
      </div>

      {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}

      {query && (
        <div
          id="ticker-search-results"
          role="listbox"
          className="mt-3 max-h-64 space-y-1 overflow-auto rounded-2xl border border-white/5 bg-black/40 p-2"
        >
          {loading && <p className="px-3 py-2 text-xs text-white/40">Searching...</p>}
          {!loading && results.length === 0 && (
            <p className="px-3 py-2 text-xs text-white/40">No matches. Try a different keyword.</p>
          )}
          {results.map((symbol) => (
            <button
              key={symbol.symbol}
              type="button"
              role="option"
              className="focus-ring flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm text-white/80 hover:bg-white/10"
              onClick={() => handleSelect(symbol)}
            >
              <div>
                <p className="font-mono text-sm font-semibold tracking-tight text-white">{symbol.symbol}</p>
                <p className="text-xs text-white/50">{symbol.name}</p>
              </div>
              <Badge tone="neutral" className="uppercase">
                {symbol.exchange}
              </Badge>
            </button>
          ))}
        </div>
      )}

      {!query && (
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/40">
          <span className="text-white/60">Try:</span>
          {['AAPL', 'NVDA', 'TSLA', 'SHOP'].map((symbol) => (
            <button
              key={symbol}
              type="button"
              className="rounded-full border border-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/70 transition hover:border-white/20 hover:bg-white/10"
              onClick={() => setQuery(symbol)}
            >
              {symbol}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

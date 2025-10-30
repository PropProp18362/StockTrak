import { useMemo } from 'react';
import type { QuoteTile as QuoteTileType } from '@/types';
import { useQuoteStore } from '@/store/quoteStore';
import { QuoteTile } from './QuoteTile';
import { Skeleton } from '../ui/Skeleton';

interface QuotesGridProps {
  symbols: string[];
  selectedSymbol: string | null;
  onSelectSymbol: (symbol: string) => void;
  watchlistName: string;
}

export const QuotesGrid = ({ symbols, selectedSymbol, onSelectSymbol, watchlistName }: QuotesGridProps) => {
  const quotes = useQuoteStore((state) => state.quotes);

  const enriched = useMemo(() => {
    return symbols.map((symbol) => ({ symbol, quote: quotes[symbol] as QuoteTileType | undefined }));
  }, [symbols, quotes]);

  if (symbols.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-sm text-white/50">
        Add tickers to {watchlistName} to start receiving live market data.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">{watchlistName}</h2>
        <span className="text-xs uppercase tracking-[0.2em] text-white/40">LIVE</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {enriched.map(({ symbol, quote }) => (
          <QuoteTile
            key={symbol}
            symbol={symbol}
            quote={quote}
            selected={selectedSymbol === symbol}
            onSelect={() => onSelectSymbol(symbol)}
          />
        ))}

        {enriched.length === 0 && (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-40" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

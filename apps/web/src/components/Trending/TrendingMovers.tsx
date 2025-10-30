import { useEffect, useState } from 'react';
import type { TrendItem } from '@/types';
import { marketDataService } from '@/services/api/marketDataService';
import { Skeleton } from '../ui/Skeleton';
import clsx from 'clsx';

const formatCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2
});

const formatVolume = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1
});

export const TrendingMovers = () => {
  const [trending, setTrending] = useState<TrendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    marketDataService
      .fetchTrending()
      .then((response) => {
        if (!active) return;
        setTrending(response);
      })
      .catch((err: any) => {
        if (!active) return;
        setError(err?.message ?? 'Unable to load trending movers');
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="rounded-3xl border border-white/5 bg-surface/60 p-4 backdrop-blur">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-white/50">
          Trending Movers
        </h3>
        <span className="text-xs text-white/40">Top volume gainers</span>
      </div>

      {loading && (
        <div className="mt-4 space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-rose-500/10 p-3 text-xs text-rose-300">
          {error}
        </p>
      )}

      {!loading && !error && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {trending.map((item) => {
            const isPositive = item.changePercent >= 0;
            return (
              <li
                key={item.symbol}
                className="rounded-2xl border border-white/5 bg-white/5 p-3 text-sm text-white/80"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-mono text-sm font-semibold text-white">{item.symbol}</p>
                    <p className="text-xs text-white/50">{item.name}</p>
                  </div>
                  <span
                    className={clsx(
                      'rounded-full px-2 py-1 text-xs font-semibold',
                      isPositive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-200'
                    )}
                  >
                    {isPositive ? '+' : ''}
                    {item.changePercent.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-white/50">
                  <span>{formatCurrency.format(item.price)}</span>
                  <span>Vol {formatVolume.format(item.volume)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

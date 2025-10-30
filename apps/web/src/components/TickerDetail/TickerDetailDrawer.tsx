import { useEffect, useMemo, useState } from 'react';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Brush
} from 'recharts';
import type { ChartPoint, Timeframe } from '@/types';
import { marketDataService } from '@/services/api/marketDataService';
import { useQuoteStore } from '@/store/quoteStore';
import { Badge } from '../ui/Badge';
import { Skeleton } from '../ui/Skeleton';
import { Button } from '../ui/Button';

interface TickerDetailDrawerProps {
  symbol: string | null;
  watchlistName: string;
  onClose: () => void;
  defaultTimeframe: Timeframe;
  favoriteMetrics?: Array<'marketCap' | 'volume' | 'peRatio' | 'dividendYield'>;
}

const timeframeOptions: Timeframe[] = ['1D', '1W', '1M', '3M', '1Y'];

const formatCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2
});

const formatNumber = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2
});

const formatTimestamp = (timestamp: number, timeframe: Timeframe) => {
  const date = new Date(timestamp);
  if (timeframe === '1D') {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  }
  if (timeframe === '1W' || timeframe === '1M') {
    return date.toLocaleString('en-US', { month: 'short', day: 'numeric' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
};

export const TickerDetailDrawer = ({
  symbol,
  watchlistName,
  onClose,
  defaultTimeframe,
  favoriteMetrics = ['marketCap', 'volume', 'peRatio']
}: TickerDetailDrawerProps) => {
  const [timeframe, setTimeframe] = useState<Timeframe>(defaultTimeframe);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brushRange, setBrushRange] = useState<[number, number] | null>(null);

  const quote = useQuoteStore((state) => (symbol ? state.quotes[symbol] : undefined));
  const derivedPe = useMemo(() => {
    if (!quote) return null;
    const denominator = Math.max(1, Math.abs(quote.change) + quote.price / 25);
    return (quote.price / denominator).toFixed(2);
  }, [quote]);
  const derivedDividend = useMemo(() => {
    if (!quote) return null;
    return `${Math.max(0, 2 - quote.changePercent / 3).toFixed(2)}%`;
  }, [quote]);

  useEffect(() => {
    if (!symbol) return;
    setTimeframe(defaultTimeframe);
  }, [symbol, defaultTimeframe]);

  useEffect(() => {
    if (!symbol) return;
    let active = true;
    setLoading(true);
    setError(null);
    marketDataService
      .fetchChart(symbol, timeframe)
      .then((points) => {
        if (!active) return;
        setChartData(points);
        setBrushRange(null);
      })
      .catch((err: any) => {
        if (!active) return;
        setError(err?.message ?? 'Failed to load chart data');
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [symbol, timeframe]);

  const data = useMemo(() => {
    if (!brushRange || brushRange[1] <= brushRange[0]) return chartData;
    return chartData.slice(brushRange[0], brushRange[1]);
  }, [chartData, brushRange]);

  if (!symbol) {
    return (
      <aside className="rounded-3xl border border-dashed border-white/10 bg-surface/40 p-6 text-sm text-white/50">
        Select a ticker tile to open the detail drawer.
      </aside>
    );
  }

  return (
    <aside className="flex h-full min-h-[720px] flex-col gap-4 rounded-3xl border border-white/5 bg-surface/80 p-6 backdrop-blur">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/40">{watchlistName}</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">{symbol}</h2>
          <p className="text-xs text-white/50">Last updated {quote ? new Date(quote.updatedAt).toLocaleTimeString() : '—'}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-white/10 p-2 text-white/60 transition hover:border-white/30 hover:text-white"
          aria-label="Close details"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path fill="currentColor" d="M6.225 4.811 4.811 6.225 10.586 12l-5.775 5.775 1.414 1.414L12 13.414l5.775 5.775 1.414-1.414L13.414 12l5.775-5.775-1.414-1.414L12 10.586z" />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {timeframeOptions.map((option) => (
          <Button
            key={option}
            size="sm"
            variant={option === timeframe ? 'primary' : 'ghost'}
            onClick={() => setTimeframe(option)}
            aria-pressed={option === timeframe}
          >
            {option}
          </Button>
        ))}
      </div>

      <div className="relative flex h-80 flex-col rounded-3xl border border-white/5 bg-black/20 p-4">
        {loading && <Skeleton className="absolute inset-0 h-full rounded-3xl" />}
        {error && (
          <p role="alert" className="m-auto max-w-[12rem] rounded-xl bg-rose-500/10 p-4 text-center text-xs text-rose-200">
            {error}
          </p>
        )}
        {!loading && !error && data.length > 0 && (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
              <defs>
                <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="10%" stopColor="#60a5fa" stopOpacity={0.6} />
                  <stop offset="90%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
              <XAxis
                dataKey="timestamp"
                stroke="#94a3b8"
                tickFormatter={(value) => formatTimestamp(value as number, timeframe)}
              />
              <YAxis
                yAxisId="price"
                stroke="#94a3b8"
                orientation="right"
                tickFormatter={(value) => `$${Number(value).toFixed(0)}`}
              />
              <YAxis
                yAxisId="volume"
                hide
                domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.2)]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(10, 15, 40, 0.95)',
                  borderRadius: '14px',
                  border: '1px solid rgba(255,255,255,0.06)',
                  color: '#fff'
                }}
                formatter={(value: number, name) => {
                  if (name === 'volume') {
                    return [formatNumber.format(value), 'Volume'];
                  }
                  if (name === 'sma20') {
                    return [`${formatCurrency.format(value)}`, 'SMA 20'];
                  }
                  if (name === 'sma50') {
                    return [`${formatCurrency.format(value)}`, 'SMA 50'];
                  }
                  return [`${formatCurrency.format(value)}`, 'Price'];
                }}
                labelFormatter={(value) => formatTimestamp(value as number, timeframe)}
              />
              <Legend verticalAlign="top" height={30} wrapperStyle={{ color: '#94a3b8' }} />
              <Area
                yAxisId="price"
                dataKey="price"
                stroke="#60a5fa"
                fill="url(#priceGradient)"
                strokeWidth={2}
                type="monotone"
                dot={false}
                isAnimationActive={false}
              />
              <Line yAxisId="price" dataKey="sma20" stroke="#34d399" strokeWidth={1.5} dot={false} />
              <Line yAxisId="price" dataKey="sma50" stroke="#f59e0b" strokeWidth={1.5} dot={false} />
              <Bar yAxisId="volume" dataKey="volume" fill="#38bdf8" opacity={0.35} barSize={6} />
              <Brush
                dataKey="timestamp"
                travellerWidth={8}
                height={24}
                stroke="#60a5fa"
                fill="rgba(15,23,42,0.6)"
                onChange={(range) => {
                  if (range && typeof range.startIndex === 'number' && typeof range.endIndex === 'number') {
                    setBrushRange([range.startIndex, range.endIndex]);
                  }
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm text-white/70">
        <div className="rounded-2xl border border-white/5 bg-black/30 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/40">Key Stats</p>
          <div className="mt-3 space-y-2 text-sm text-white">
            <div className="flex items-center justify-between">
              <span>Open</span>
              <span>{quote ? formatCurrency.format(quote.open) : '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Prev Close</span>
              <span>{quote ? formatCurrency.format(quote.previousClose) : '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Day Range</span>
              <span>
                {quote ? `${formatCurrency.format(quote.low)} — ${formatCurrency.format(quote.high)}` : '—'}
              </span>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-white/5 bg-black/30 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-white/40">Favorites</p>
          <div className="mt-3 space-y-2 text-sm text-white">
            {favoriteMetrics.includes('marketCap') && (
              <div className="flex items-center justify-between">
                <span>Market Cap</span>
                <span>{quote ? formatNumber.format(quote.marketCap) : '—'}</span>
              </div>
            )}
            {favoriteMetrics.includes('volume') && (
              <div className="flex items-center justify-between">
                <span>Volume</span>
                <span>{quote ? formatNumber.format(quote.volume) : '—'}</span>
              </div>
            )}
            {favoriteMetrics.includes('peRatio') && (
              <div className="flex items-center justify-between">
                <span>PE (Sim)</span>
                <span>{derivedPe ?? '—'}</span>
              </div>
            )}
            {favoriteMetrics.includes('dividendYield') && (
              <div className="flex items-center justify-between">
                <span>Dividend Yield</span>
                <span>{derivedDividend ?? '—'}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-white/50">
        <Badge tone="neutral">Zoom &amp; pan with brush</Badge>
        <Badge tone="neutral">Overlay SMA 20/50</Badge>
        <Badge tone="neutral">Volume Bars</Badge>
      </div>
    </aside>
  );
};

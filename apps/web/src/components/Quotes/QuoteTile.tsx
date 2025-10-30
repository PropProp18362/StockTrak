import { memo } from 'react';
import type { QuoteTile as QuoteTileType } from '@/types';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';

interface QuoteTileProps {
  symbol: string;
  quote?: QuoteTileType;
  selected: boolean;
  onSelect: () => void;
}

const formatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2
});

const formatCompact = new Intl.NumberFormat('en-US', {
  notation: 'compact'
});

export const QuoteTile = memo(({ symbol, quote, selected, onSelect }: QuoteTileProps) => {
  const isPositive = (quote?.changePercent ?? 0) >= 0;

  return (
    <motion.button
      layout
      type="button"
      className={clsx(
        'tile group flex flex-col gap-3 border border-white/5 p-4 text-left transition duration-200',
        selected && 'ring-2 ring-accent focus:outline-none'
      )}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`View details for ${symbol}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-lg font-semibold tracking-tight text-white">{symbol}</p>
          <p className="text-xs text-white/50">{quote?.name ?? 'Loading name...'}</p>
        </div>
        <AnimatePresence>
          {quote && (
            <motion.span
              key={quote.updatedAt}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className={clsx('rounded-full px-3 py-1 text-xs font-semibold', isPositive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-200')}
            >
              {isPositive ? '+' : ''}
              {quote.changePercent.toFixed(2)}%
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-end justify-between">
        <div className="flex flex-col">
          <span className="text-2xl font-semibold text-white">
            {quote ? formatter.format(quote.price) : '—'}
          </span>
          <span className={clsx('text-xs font-medium', isPositive ? 'text-emerald-400' : 'text-rose-400')}>
            {quote ? `${isPositive ? '+' : ''}${quote.change.toFixed(2)}` : 'streaming'}
          </span>
        </div>
        <div className="flex flex-col items-end text-xs text-white/60">
          <span>Vol {quote ? formatCompact.format(quote.volume) : '—'}</span>
          <span>Cap {quote ? formatCompact.format(quote.marketCap) : '—'}</span>
        </div>
      </div>

      <div className=" relative h-16 overflow-hidden rounded-xl bg-gradient-to-br from-brand/10 via-brand/5 to-transparent">
        <div
          className={clsx(
            'absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/10 to-transparent transition-opacity duration-500',
            quote ? 'opacity-0 group-hover:opacity-100' : 'opacity-60'
          )}
        />
        <svg viewBox="0 0 160 64" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id={`price-${symbol}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isPositive ? '#34d399' : '#fb7185'} stopOpacity="0.8" />
              <stop offset="100%" stopColor={isPositive ? '#34d399' : '#fb7185'} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 40 Q 40 10, 80 30 T 160 24"
            stroke={isPositive ? '#34d399' : '#fb7185'}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={quote ? 0.9 : 0.2}
          />
          <path
            d="M0 40 Q 40 10, 80 30 T 160 24 L 160 64 L 0 64 Z"
            fill={`url(#price-${symbol})`}
            opacity={quote ? 0.45 : 0}
          />
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs text-white/60">
        <div>
          <span className="text-white/40">High</span>
          <p className="font-semibold text-white">{quote ? formatter.format(quote.high) : '—'}</p>
        </div>
        <div>
          <span className="text-white/40">Low</span>
          <p className="font-semibold text-white">{quote ? formatter.format(quote.low) : '—'}</p>
        </div>
      </div>
    </motion.button>
  );
});

QuoteTile.displayName = 'QuoteTile';

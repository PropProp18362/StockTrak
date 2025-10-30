import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Timeframe } from '@/types';
import { Button } from '../ui/Button';
import clsx from 'clsx';

interface PreferencesMenuProps {
  preferences: {
    ready: boolean;
    loading: boolean;
    error: string | null;
    defaultWatchlistId: string | null;
    defaultTimeframe: Timeframe;
    favoriteMetrics: Array<'marketCap' | 'volume' | 'peRatio' | 'dividendYield'>;
    setDefaultTimeframe: (timeframe: Timeframe) => Promise<void>;
    setFavoriteMetrics: (metrics: Array<'marketCap' | 'volume' | 'peRatio' | 'dividendYield'>) => Promise<void>;
    setDefaultWatchlist: (watchlistId: string) => Promise<void>;
  };
}

const metricOptions: Array<{ id: 'marketCap' | 'volume' | 'peRatio' | 'dividendYield'; label: string }> = [
  { id: 'marketCap', label: 'Market Cap' },
  { id: 'volume', label: 'Volume' },
  { id: 'peRatio', label: 'PE Ratio' },
  { id: 'dividendYield', label: 'Dividend Yield' }
];

export const PreferencesMenu = ({ preferences }: PreferencesMenuProps) => {
  const [open, setOpen] = useState(false);
  const [localTimeframe, setLocalTimeframe] = useState<Timeframe>(preferences.defaultTimeframe);
  const [localMetrics, setLocalMetrics] = useState(preferences.favoriteMetrics);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLocalTimeframe(preferences.defaultTimeframe);
  }, [preferences.defaultTimeframe]);

  useEffect(() => {
    setLocalMetrics(preferences.favoriteMetrics);
  }, [preferences.favoriteMetrics]);

  const toggleMetric = (metric: (typeof metricOptions)[number]['id']) => {
    setLocalMetrics((prev) =>
      prev.includes(metric) ? prev.filter((item) => item !== metric) : [...prev, metric]
    );
  };

  const applyPreferences = async () => {
    setSaving(true);
    await Promise.all([
      preferences.setDefaultTimeframe(localTimeframe),
      preferences.setFavoriteMetrics(localMetrics)
    ]);
    setSaving(false);
    setOpen(false);
  };

  return (
    <div className="relative">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen((state) => !state)}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        Preferences
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-label="Dashboard preferences"
            className="absolute right-0 z-40 mt-3 w-72 rounded-2xl border border-white/10 bg-surface/90 p-4 shadow-xl backdrop-blur"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Personalization</p>
              <button
                type="button"
                className="rounded-full border border-white/10 p-1 text-white/60 hover:border-white/30 hover:text-white"
                aria-label="Close preferences"
                onClick={() => setOpen(false)}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path fill="currentColor" d="M6.225 4.811 4.811 6.225 10.586 12l-5.775 5.775 1.414 1.414L12 13.414l5.775 5.775 1.414-1.414L13.414 12l5.775-5.775-1.414-1.414L12 10.586z" />
                </svg>
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/40">Default Timeframe</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(['1D', '1W', '1M', '3M', '1Y'] as Timeframe[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={clsx(
                        'rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide transition',
                        localTimeframe === option ? 'bg-brand text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'
                      )}
                      onClick={() => setLocalTimeframe(option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/40">Favorite Metrics</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {metricOptions.map((metric) => (
                    <button
                      key={metric.id}
                      type="button"
                      onClick={() => toggleMetric(metric.id)}
                      className={clsx(
                        'rounded-2xl border px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide transition',
                        localMetrics.includes(metric.id)
                          ? 'border-accent bg-accent/10 text-accent'
                          : 'border-white/10 bg-white/5 text-white/60 hover:border-white/20 hover:text-white'
                      )}
                    >
                      {metric.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {preferences.error && (
              <p role="alert" className="mt-3 rounded-xl bg-rose-500/10 p-2 text-xs text-rose-200">
                {preferences.error}
              </p>
            )}

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-white/40">Preferences auto-sync across sessions</span>
              <Button size="sm" onClick={applyPreferences} disabled={saving}>
                {saving ? 'Saving…' : 'Apply'}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

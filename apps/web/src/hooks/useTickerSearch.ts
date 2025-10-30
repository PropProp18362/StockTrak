import { useEffect, useMemo, useRef, useState } from 'react';
import type { SymbolSummary } from '@/types';
import { marketDataService } from '@/services/api/marketDataService';

const SEARCH_DEBOUNCE_MS = 250;

export const useTickerSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SymbolSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    setLoading(true);
    setError(null);
    controller.current?.abort();
    const abortController = new AbortController();
    controller.current = abortController;

    const timeout = window.setTimeout(async () => {
      try {
        const symbols = await marketDataService.searchSymbols(query);
        if (!abortController.signal.aborted) {
          setResults(symbols);
        }
      } catch (error: any) {
        if (!abortController.signal.aborted) {
          setError(error?.message ?? 'Unable to fetch symbols');
        }
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      abortController.abort();
      window.clearTimeout(timeout);
    };
  }, [query]);

  return useMemo(
    () => ({
      query,
      setQuery,
      results,
      loading,
      error,
      reset: () => {
        controller.current?.abort();
        setQuery('');
        setResults([]);
        setLoading(false);
        setError(null);
      }
    }),
    [query, results, loading, error]
  );
};

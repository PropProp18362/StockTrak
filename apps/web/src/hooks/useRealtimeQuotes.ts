import { useEffect } from 'react';
import { quoteStreamingClient } from '@/services/streaming/quoteStreamingClient';
import { useQuoteStore } from '@/store/quoteStore';
import { marketDataService } from '@/services/api/marketDataService';

export const useRealtimeQuotes = (symbols: string[]) => {
  const upsert = useQuoteStore((state) => state.upsert);
  const bulkUpsert = useQuoteStore((state) => state.bulkUpsert);

  useEffect(() => {
    const uniqueSymbols = Array.from(new Set(symbols.filter(Boolean)));
    if (uniqueSymbols.length === 0) {
      return;
    }

    let active = true;
    const unsubscribers: Array<() => void> = [];

    (async () => {
      try {
        const quotes = await marketDataService.fetchQuotes(uniqueSymbols);
        if (active) {
          bulkUpsert(quotes);
        }
      } catch (error) {
        console.warn('[RealtimeQuotes] failed to fetch initial quotes', error);
      }
    })();

    uniqueSymbols.forEach((symbol) => {
      const unsubscribe = quoteStreamingClient.subscribe(symbol, (quote) => {
        upsert(quote);
      });
      unsubscribers.push(unsubscribe);
    });

    return () => {
      active = false;
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [symbols, bulkUpsert, upsert]);
};

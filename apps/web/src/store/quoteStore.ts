import { create } from 'zustand';
import type { QuoteTile } from '@/types';

interface QuoteState {
  quotes: Record<string, QuoteTile>;
  upsert: (quote: QuoteTile) => void;
  bulkUpsert: (payload: QuoteTile[]) => void;
  reset: () => void;
}

export const useQuoteStore = create<QuoteState>((set) => ({
  quotes: {},
  upsert: (quote) =>
    set((state) => ({
      quotes: { ...state.quotes, [quote.symbol]: quote }
    })),
  bulkUpsert: (payload) =>
    set((state) => ({
      quotes: {
        ...state.quotes,
        ...payload.reduce<Record<string, QuoteTile>>((acc, quote) => {
          acc[quote.symbol] = quote;
          return acc;
        }, {})
      }
    })),
  reset: () => set({ quotes: {} })
}));

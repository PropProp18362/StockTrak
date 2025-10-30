import type { ChartPoint, QuoteTile, SymbolSummary, TrendItem, Timeframe } from '@/types';
import { apiClient } from './apiClient';

export const marketDataService = {
  searchSymbols(query: string) {
    return apiClient.get<SymbolSummary[]>('/symbols/search', {
      params: { q: query }
    });
  },
  fetchTrending() {
    return apiClient.get<TrendItem[]>('/trending');
  },
  fetchQuotes(symbols: string[]) {
    return apiClient.get<QuoteTile[]>('/quotes', {
      params: { symbols: symbols.join(',') }
    });
  },
  fetchChart(symbol: string, timeframe: Timeframe) {
    return apiClient.get<ChartPoint[]>(`/charts/${symbol}`, {
      params: { timeframe }
    });
  }
};

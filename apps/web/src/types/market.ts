export type Timeframe = '1D' | '1W' | '1M' | '3M' | '1Y';

export interface Quote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  volume: number;
  updatedAt: string;
}

export interface QuoteTile extends Quote {
  name: string;
  marketCap: number;
}

export interface Watchlist {
  id: string;
  name: string;
  symbols: string[];
}

export interface SymbolSummary {
  symbol: string;
  name: string;
  sector: string;
  exchange: string;
}

export interface TrendItem {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  volume: number;
}

export interface ChartPoint {
  timestamp: number;
  price: number;
  volume: number;
  sma20: number;
  sma50: number;
}

export interface UserPreferences {
  defaultTimeframe: Timeframe;
  favoriteMetrics: Array<'marketCap' | 'volume' | 'peRatio' | 'dividendYield'>;
  defaultWatchlistId: string | null;
}

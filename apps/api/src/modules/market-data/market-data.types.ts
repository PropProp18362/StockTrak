import type { ISODateString, JsonValue, StockDto, StockQuoteDto } from "@acme/types";

export interface ProviderQuote {
  symbol: string;
  price: number;
  open?: number | null;
  high?: number | null;
  low?: number | null;
  volume?: number | null;
  currency: string;
  timestamp: ISODateString;
}

export interface ProviderCandle {
  symbol: string;
  timestamp: ISODateString;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number | null;
  currency: string;
}

export interface ProviderMetadata {
  symbol: string;
  name: string;
  exchange: string;
  currency: string;
  timezone: string;
  sector?: string | null;
  industry?: string | null;
  description?: string | null;
  isActive?: boolean;
  locale?: string | null;
  additional?: JsonValue;
}

export interface FetchHistoricalOptions {
  from: Date;
  to: Date;
  resolution: "1min" | "5min" | "15min" | "30min" | "1hour" | "1day";
}

export interface MarketDataIngestionSummary {
  stock: StockDto;
  quote: StockQuoteDto;
  historicalPoints: number;
  metadata: ProviderMetadata;
  fromCache: boolean;
  ingestedAt: ISODateString;
}

export interface IngestSymbolOptions {
  force?: boolean;
  includeHistorical?: boolean;
  lookbackDays?: number;
}

export interface IngestQuoteResult {
  symbol: string;
  stockId: string;
  quoteId: string;
  fromCache: boolean;
  ingestedAt: ISODateString;
}

import type { StockDto, StockQuoteDto } from "@acme/types";
import type { ProviderMetadata } from "./market-data.types";

export const MarketDataEvents = {
  QuoteIngested: "market-data.quote.ingested",
  HistoricalBackfilled: "market-data.historical.backfilled"
} as const;

export interface QuoteIngestedEvent {
  symbol: string;
  stock: StockDto;
  quote: StockQuoteDto;
  metadata: ProviderMetadata;
}

export interface HistoricalBackfilledEvent {
  symbol: string;
  stock: StockDto;
  candles: number;
  metadata: ProviderMetadata;
}

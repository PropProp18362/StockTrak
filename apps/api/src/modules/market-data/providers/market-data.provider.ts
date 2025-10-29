import type { DataProviderName } from "@acme/types";
import type { FetchHistoricalOptions, ProviderCandle, ProviderMetadata, ProviderQuote } from "../market-data.types";

export class RateLimitExceededError extends Error {
  constructor(message = "Rate limit exceeded") {
    super(message);
    this.name = "RateLimitExceededError";
  }
}

export class ProviderResponseError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = "ProviderResponseError";
  }
}

export interface MarketDataProvider {
  readonly name: DataProviderName;
  fetchQuote(symbol: string): Promise<ProviderQuote>;
  fetchHistorical(symbol: string, options: FetchHistoricalOptions): Promise<ProviderCandle[]>;
  fetchMetadata(symbol: string): Promise<ProviderMetadata>;
}

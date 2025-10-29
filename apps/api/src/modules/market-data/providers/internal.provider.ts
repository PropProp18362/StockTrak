import { Injectable } from "@nestjs/common";
import { DataProviderName } from "@acme/types";
import type { MarketDataProvider } from "./market-data.provider";
import { ProviderResponseError } from "./market-data.provider";
import type { FetchHistoricalOptions, ProviderCandle, ProviderMetadata, ProviderQuote } from "../market-data.types";

@Injectable()
export class InternalMarketDataProvider implements MarketDataProvider {
  readonly name = DataProviderName.INTERNAL;

  async fetchQuote(symbol: string): Promise<ProviderQuote> {
    throw new ProviderResponseError(`No external market data provider configured for ${symbol}`);
  }

  async fetchHistorical(symbol: string, _options: FetchHistoricalOptions): Promise<ProviderCandle[]> {
    throw new ProviderResponseError(`No external market data provider configured for ${symbol}`);
  }

  async fetchMetadata(symbol: string): Promise<ProviderMetadata> {
    throw new ProviderResponseError(`No external market data provider configured for ${symbol}`);
  }
}

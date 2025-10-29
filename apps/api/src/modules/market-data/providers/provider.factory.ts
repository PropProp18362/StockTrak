import type { HttpService } from "@nestjs/axios";
import { Logger } from "@nestjs/common";
import { DataProviderName } from "@acme/types";
import type { MarketDataProvider } from "./market-data.provider";
import { FinnhubMarketDataProvider } from "./finnhub.provider";
import { PolygonMarketDataProvider } from "./polygon.provider";
import { InternalMarketDataProvider } from "./internal.provider";
import type { MarketDataConfig } from "../market-data.config";

export function createMarketDataProvider(http: HttpService, config: MarketDataConfig): MarketDataProvider {
  switch (config.provider) {
    case DataProviderName.FINNHUB:
      return new FinnhubMarketDataProvider(http, config);
    case DataProviderName.POLYGON:
      return new PolygonMarketDataProvider(http, config);
    default:
      Logger.warn(`Falling back to internal market data provider for provider ${config.provider}`);
      return new InternalMarketDataProvider();
  }
}

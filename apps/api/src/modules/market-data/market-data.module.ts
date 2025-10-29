import { Module } from "@nestjs/common";
import { HttpModule, HttpService } from "@nestjs/axios";
import { CacheModule } from "@nestjs/cache-manager";
import { MarketDataService } from "./market-data.service";
import { MarketDataAdminController } from "./market-data.controller";
import { ManualIngestGuard } from "./guards/manual-ingest.guard";
import { MarketDataScheduler } from "./market-data.scheduler";
import { DataProviderStatusRepository } from "./data-provider-status.repository";
import { MARKET_DATA_CONFIG, marketDataConfig } from "./market-data.config";
import { MARKET_DATA_PROVIDER } from "./market-data.tokens";
import { createMarketDataProvider } from "./providers/provider.factory";
import type { MarketDataConfig } from "./market-data.config";

@Module({
  imports: [HttpModule.register({ timeout: 5000 }), CacheModule.register({ ttl: 0 })],
  controllers: [MarketDataAdminController],
  providers: [
    {
      provide: MARKET_DATA_CONFIG,
      useFactory: marketDataConfig
    },
    {
      provide: MARKET_DATA_PROVIDER,
      inject: [HttpService, MARKET_DATA_CONFIG],
      useFactory: (httpService: HttpService, config: MarketDataConfig) => createMarketDataProvider(httpService, config)
    },
    MarketDataService,
    MarketDataScheduler,
    DataProviderStatusRepository,
    ManualIngestGuard
  ],
  exports: [MarketDataService]
})
export class MarketDataModule {}

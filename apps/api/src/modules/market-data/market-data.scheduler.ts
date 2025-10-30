import { Inject, Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { SchedulerRegistry } from "@nestjs/schedule";
import { CronJob } from "cron";
import { MarketDataService } from "./market-data.service";
import { MARKET_DATA_CONFIG } from "./market-data.config";
import type { MarketDataConfig } from "./market-data.config";
import type { IngestSymbolOptions } from "./market-data.types";

@Injectable()
export class MarketDataScheduler implements OnModuleInit {
  private readonly logger = new Logger(MarketDataScheduler.name);

  constructor(
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly marketDataService: MarketDataService,
    @Inject(MARKET_DATA_CONFIG) private readonly config: MarketDataConfig
  ) {}

  onModuleInit(): void {
    if (!this.config.scheduler.enabled) {
      this.logger.log("Market data scheduler disabled via configuration");
      return;
    }

    this.registerJob("market-data.intraday", this.config.scheduler.intradayCron, () =>
      this.runForSymbols("intraday", { includeHistorical: false })
    );

    this.registerJob("market-data.after-hours", this.config.scheduler.afterHoursCron, () =>
      this.runForSymbols("after-hours", { includeHistorical: true, force: true })
    );

    this.registerJob("market-data.backfill", this.config.scheduler.backfillCron, () =>
      this.runForSymbols("backfill", {
        includeHistorical: true,
        force: true,
        lookbackDays: this.config.backfillLookbackDays
      })
    );
  }

  private registerJob(name: string, expression: string, handler: () => Promise<void>): void {
    if (!expression || expression.trim().length === 0) {
      this.logger.warn(`Skipped registration for ${name}; cron expression is empty`);
      return;
    }

    const job = new CronJob(expression, () => {
      void handler();
    });

    this.schedulerRegistry.addCronJob(name, job);
    job.start();
    this.logger.log(`Registered market data cron job ${name} (${expression})`);
  }

  private async runForSymbols(origin: string, options: IngestSymbolOptions): Promise<void> {
    if (!this.config.symbols.length) {
      this.logger.warn(`Market data scheduler ${origin} has no symbols to process`);
      return;
    }

    for (const symbol of this.config.symbols) {
      try {
        await this.marketDataService.ingestSymbol(symbol, options);
      } catch (error) {
        this.logger.warn(`Scheduled market data ingestion failed for ${symbol} (${origin}): ${(error as Error).message}`);
      }
    }
  }
}

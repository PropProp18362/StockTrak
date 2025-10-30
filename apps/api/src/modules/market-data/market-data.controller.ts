import { Controller, Param, Post, Query, UseGuards } from "@nestjs/common";
import { MarketDataService } from "./market-data.service";
import { ManualIngestGuard } from "./guards/manual-ingest.guard";
import type { IngestSymbolOptions, MarketDataIngestionSummary } from "./market-data.types";

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) {
    return fallback;
  }

  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function parseNumber(value: string | undefined): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

@Controller("admin/ingest")
@UseGuards(ManualIngestGuard)
export class MarketDataAdminController {
  constructor(private readonly marketDataService: MarketDataService) {}

  @Post(":symbol")
  ingestSymbol(
    @Param("symbol") symbol: string,
    @Query("force") force?: string,
    @Query("historical") historical?: string,
    @Query("lookbackDays") lookbackDays?: string
  ): Promise<MarketDataIngestionSummary> {
    const options: IngestSymbolOptions = {
      force: parseBoolean(force, false),
      includeHistorical: parseBoolean(historical, true),
      lookbackDays: parseNumber(lookbackDays)
    };

    return this.marketDataService.ingestSymbol(symbol, options);
  }
}
